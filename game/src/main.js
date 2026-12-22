// The Clockwork Conservatory — game logic: state, hotspots, inventory,
// puzzle modals, hints, journal, timer, save/continue and screenshot presets.
import { SCENES, ROOM_NAMES, bannerArt, gearSVG } from './scenes.js';
import { ITEMS, SAFE_CODE, CHIMES, CHIME_MELODY, GEAR_CHOICES, GEAR_TEETH_NEEDED, WIND_TURNS_NEEDED, JOURNAL_CLUES, currentObjective, gradeFor } from './puzzles.js';
import { sfx, setMuted, isMuted, startAmbience } from './audio.js';

const $ = (id) => document.getElementById(id);
const SAVE_KEY = 'clockwork-conservatory-save-v1';

function freshState() {
  return {
    room: 'palm', inv: [], selected: null, journal: [],
    flags: {
      vineCut: false, steamVented: false, safeOpen: false, gearFitted: false,
      crankOiled: false, machineOn: false, beamPlaced: false, waxMelted: false,
      domeOpen: false, escaped: false, windTurns: 0, keyInserted: false,
    },
    hintsUsed: 0, hintLevels: {}, elapsed: 0, playing: false, won: false,
  };
}
let state = freshState();
let startedAt = null;

function elapsedSeconds() {
  return state.elapsed + (startedAt ? Math.floor((Date.now() - startedAt) / 1000) : 0);
}
function fmt(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

/* ---------- persistence ---------- */
function save() {
  if (!state.playing || state.won) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, elapsed: elapsedSeconds(), selected: null }));
  } catch { /* storage unavailable: play on without saving */ }
}
function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
}

/* ---------- feedback ---------- */
function say(text) {
  $('message').textContent = text;
  $('sr-status').textContent = text;
}
let toastTimer = null;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}
function deny(text) {
  say(text);
  sfx.denied();
  const stage = $('stage');
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
}
function learn(clueId) {
  if (!state.journal.includes(clueId)) {
    state.journal.push(clueId);
    toast('📓 Clue added to journal (J)');
  }
}
function give(itemId) {
  if (!state.inv.includes(itemId)) state.inv.push(itemId);
  sfx.pickup();
  toast(`🎒 Got: ${ITEMS[itemId].icon} ${ITEMS[itemId].name}`);
}

/* ---------- hotspots ---------- */
// x/y/w/h are percentages of the stage. `item` = inventory item this target wants.
function hotspotsFor(room) {
  const f = state.flags;
  if (room === 'palm') return [
    { id: 'bench', label: state.inv.includes('shears') || f.vineCut ? 'Potting bench' : 'Potting bench — take shears ✂️', x: 20, y: 72, w: 22, h: 30, done: state.inv.includes('shears') || f.vineCut },
    { id: 'almanac', label: 'Read the gardener’s almanac 📖', x: 41, y: 68, w: 13, h: 34, done: state.journal.includes('almanac') },
    { id: 'safe', label: f.safeOpen ? 'Open safe — take the prism 🔺' : 'Keypad safe 🔒 — enter code', x: 81, y: 64, w: 15, h: 34, done: f.safeOpen },
    { id: 'orchids', label: 'Three orchids 🌸', x: 69, y: 86, w: 12, h: 20 },
  ];
  if (room === 'boiler') return [
    { id: 'hatch', label: !f.steamVented ? 'Boiler hatch — sealed by steam' : (state.inv.includes('oil') || f.crankOiled ? 'Boiler hatch (empty)' : 'Open hatch — take oil can 🫗'), x: 21, y: 70, w: 15, h: 26, done: state.inv.includes('oil') || f.crankOiled },
    { id: 'gauge', label: 'Pressure gauge 🧭', x: 43.5, y: 27, w: 12, h: 22, done: f.steamVented },
    { id: 'valve', label: f.steamVented ? 'Steam valve (vented ✓)' : (f.vineCut ? 'Turn the valve wheel!' : 'Vine-strangled valve 🌿'), x: 40, y: 56, w: 17, h: 30, done: f.steamVented, item: 'shears' },
    { id: 'gears', label: f.gearFitted ? 'Gear train ✓' : 'Empty axle — fit a gear ⚙️', x: 73.5, y: 53, w: 16, h: 34, done: f.gearFitted },
    { id: 'crank', label: f.machineOn ? 'Crank — machine awake ✓' : (f.crankOiled ? 'Turn the oiled crank!' : 'Rusted hand crank'), x: 88.5, y: 74, w: 14, h: 26, done: f.machineOn, item: 'oil' },
  ];
  return [
    { id: 'clock', label: f.domeOpen ? 'Dome clock — dome open ✓' : (f.keyInserted ? `Wind the clock! (${f.windTurns}/${WIND_TURNS_NEEDED})` : 'Dome clock — needs its great key 🗝️'), x: 21, y: 52, w: 22, h: 52, done: f.domeOpen, item: 'greatkey' },
    { id: 'hatch', label: f.domeOpen ? '⬆ Climb out the dome hatch!' : 'Dome hatch — sealed shut', x: 50, y: 42, w: 13, h: 44, done: f.domeOpen },
    { id: 'pedestal', label: f.beamPlaced ? 'Sunbeam splitter ☀️' : 'Empty pedestal by the sunbeam', x: 55.7, y: 74, w: 11, h: 28, done: f.beamPlaced, item: 'splitter' },
    { id: 'waxbox', label: f.waxMelted ? (state.inv.includes('greatkey') ? 'Key box (empty)' : 'Take the great key 🗝️') : 'Wax-sealed key box 🕯️', x: 42, y: 84, w: 15, h: 24, done: state.inv.includes('greatkey'), item: 'splitter' },
    { id: 'chimes', label: 'Wind chimes 🎐 — ring the melody', x: 77, y: 48, w: 24, h: 52, done: state.inv.includes('mirror') || state.inv.includes('splitter') || f.beamPlaced },
  ];
}

/* ---------- rendering ---------- */
function render() {
  $('scene').innerHTML = SCENES[state.room](state);
  $('room-name').textContent = ROOM_NAMES[state.room];
  document.querySelectorAll('.room-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.room === state.room);
  });
  const objective = currentObjective(state);
  $('objective').textContent = state.won ? '☀️ Escaped before the noon bell!' : `Objective: ${objective.text}`;
  $('hint-count').textContent = `💡 ${state.hintsUsed}`;
  $('btn-mute').textContent = isMuted() ? '🔇' : '🔊';

  const hsBox = $('hotspots');
  hsBox.innerHTML = '';
  for (const hs of hotspotsFor(state.room)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot' + (hs.done ? ' done' : '');
    btn.dataset.hotspot = hs.id;
    btn.style.left = `${hs.x}%`;
    btn.style.top = `${hs.y}%`;
    btn.style.width = `${hs.w}%`;
    btn.style.height = `${hs.h}%`;
    btn.setAttribute('aria-label', hs.label);
    btn.innerHTML = `<span class="hs-label">${hs.label}</span><span class="hs-dot"></span>`;
    btn.addEventListener('click', () => onHotspot(hs));
    hsBox.appendChild(btn);
  }

  const invBox = $('inventory');
  invBox.innerHTML = '';
  if (state.inv.length === 0) {
    invBox.innerHTML = '<div class="inv-empty">Your pockets are empty — click a glowing hotspot to find something.</div>';
  }
  for (const itemId of state.inv) {
    const item = ITEMS[itemId];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inv-item' + (state.selected === itemId ? ' selected' : '');
    btn.dataset.item = itemId;
    btn.title = item.desc;
    btn.innerHTML = `<span class="inv-icon">${item.icon}</span>${item.name}`;
    btn.addEventListener('click', () => onInventory(itemId));
    invBox.appendChild(btn);
  }
  save();
}

function goRoom(room) {
  if (state.room === room) return;
  state.room = room;
  sfx.click();
  say({
    palm: '🌴 Palm Court. Morning light, wet earth, and something useful on the bench.',
    boiler: '⚙️ Boiler & Gears. Steam, brass, and a machine that wants mending.',
    dome: '🔔 Dome Gallery. Chimes stir in the warm air under the great glass dome.',
  }[room]);
  render();
}

/* ---------- inventory interaction ---------- */
function onInventory(itemId) {
  if (state.selected && state.selected !== itemId) {
    const pair = [state.selected, itemId].sort().join('+');
    if (pair === 'mirror+prism') {
      state.inv = state.inv.filter((i) => i !== 'mirror' && i !== 'prism');
      state.selected = null;
      give('splitter');
      say('☀️ You clamp the prism over the mirror: a sunbeam splitter! Now it can bend sunlight wherever you aim it.');
      render();
      return;
    }
    deny(`🤔 ${ITEMS[state.selected].name} + ${ITEMS[itemId].name}? Nothing happens. Think about what each one does.`);
    state.selected = itemId;
    render();
    return;
  }
  state.selected = state.selected === itemId ? null : itemId;
  sfx.click();
  say(state.selected
    ? `${ITEMS[itemId].icon} ${ITEMS[itemId].name} selected — ${ITEMS[itemId].desc} Now click where to use it.`
    : `${ITEMS[itemId].name} put away.`);
  render();
}

/* ---------- hotspot actions ---------- */
function wrongItem(hs) {
  const name = ITEMS[state.selected].name;
  const specific = {
    valve: `🌿 The ${name} won’t shift this vine. It needs cutting, not forcing.`,
    crank: `⚙️ The ${name} does nothing for rust. This crank needs lubrication.`,
    clock: `🗝️ The ${name} doesn’t fit the clock’s square socket. It wants its own great key.`,
    pedestal: `☀️ The ${name} can’t bend a sunbeam. You need something that plays with light.`,
    waxbox: `🕯️ The ${name} won’t melt beeswax. Focused sunlight would.`,
  };
  deny(specific[hs.id] || `🤔 Using the ${name} here does nothing. Look at the objective banner for what’s next.`);
}

function onHotspot(hs) {
  const f = state.flags;
  if (state.selected && hs.item && state.selected !== hs.item) { wrongItem(hs); return; }
  const using = state.selected;
  const consumeSelection = () => { state.selected = null; };

  if (state.room === 'palm') {
    if (hs.id === 'bench') {
      if (!state.inv.includes('shears') && !f.vineCut) {
        give('shears');
        say('✂️ Pruning shears! Heavy, brass, and sharp enough for the thickest vine. (Select them, then click a target.)');
      } else say('🌱 Seed trays, a watering can, and the gardener’s gloves. Nothing else useful here.');
    } else if (hs.id === 'almanac') {
      learn('almanac');
      openOverlay('📖 Gardener’s almanac', `
        <p>On the lectern, open at a much-thumbed page:</p>
        <p class="verse">“Three orchids greet the dawn,<br>seven ferns bow low,<br>
        one great palm keeps watch,<br>and nine bells wait for noon.<br>
        Count us, keeper, and the safe is yours.”</p>
        <p>Underneath, in pencil: <i>“Safe combination — don’t tell the apprentices.”</i></p>`);
      say('📖 A verse of counts… and a hint about the safe. The clue is in your journal (J).');
    } else if (hs.id === 'safe') {
      if (!f.safeOpen) openKeypad();
      else if (!state.inv.includes('prism') && !state.inv.includes('splitter') && !f.beamPlaced) {
        give('prism');
        say('🔺 Inside the safe: a crystal prism, winking in the light. The gardener kept it for “bending mornings”.');
      } else say('🔒 The safe stands open and empty, smelling of cedar and secrets.');
    } else if (hs.id === 'orchids') {
      say('🌸 Three orchids, exactly as the almanac says. Someone counted these plants very carefully…');
    }
  }

  if (state.room === 'boiler') {
    if (hs.id === 'hatch') {
      if (!f.steamVented) deny('♨️ The hatch is sealed by steam pressure — it would scald you. Vent the boiler first: that red valve is the key, once it can turn.');
      else if (!state.inv.includes('oil') && !f.crankOiled) {
        give('oil');
        say('🫗 Inside the hatch: a long-spouted oil can, still full. Rust’s worst enemy.');
      } else say('🕳️ The hatch is empty now, just warm darkness and the smell of machine oil.');
    } else if (hs.id === 'gauge') {
      learn('gauge');
      say(f.steamVented
        ? '🧭 The needle rests in the green. The machine can breathe again.'
        : '🧭 The needle is deep in the red! Vent the steam before anything else — but the valve is strangled by vine.');
    } else if (hs.id === 'valve') {
      if (f.steamVented) say('✅ The valve stands open, sighing out the last wisps of steam.');
      else if (!f.vineCut) {
        if (using === 'shears') {
          f.vineCut = true;
          consumeSelection();
          sfx.snip();
          say('✂️ Snip, snip! The vine falls away in green coils. The red valve wheel is free at last — turn it!');
          toast('🌿 Vine cut! Now turn the valve');
        } else deny('🌿 A thick vine has strangled the valve wheel — it won’t budge. You need something sharp. The Palm Court bench might help.');
      } else {
        f.steamVented = true;
        sfx.valve();
        setTimeout(() => sfx.steam(), 350);
        say('♨️ WHOOOSH! Steam vents through the roof vent, the gauge needle falls to green — and the boiler hatch pops open with a clang!');
        toast('♨️ Steam vented! Hatch open');
      }
    } else if (hs.id === 'gears') {
      if (f.gearFitted) say(f.machineOn ? '⚙️ The gear train turns smooth and true, driving the whole glasshouse.' : '⚙️ The 12-tooth gear sits perfect. Now the machine needs winding — the crank!');
      else { learn('axle'); openGears(); }
    } else if (hs.id === 'crank') {
      if (f.machineOn) say('⚙️ The machine hums happily. Up in the dome, the sunbeam has swung to the pedestal.');
      else if (!f.crankOiled) {
        if (using === 'oil') {
          f.crankOiled = true;
          state.inv = state.inv.filter((i) => i !== 'oil');
          consumeSelection();
          sfx.oil();
          say('🫗 Oil creeps into the rust. The crank handle moves a hopeful inch… now turn it properly!');
          toast('🫗 Crank oiled!');
        } else deny('⚙️ The crank is rusted solid — heaving on it just hurts your hands. It needs oil first. (Something in the boiler hatch, perhaps?)');
      } else if (!f.gearFitted) {
        deny('⚙️ The crank turns… and spins uselessly. A gear is missing from the train, so nothing is driven. Mend the gears first.');
      } else {
        f.machineOn = true;
        sfx.gear();
        setTimeout(() => sfx.clunk(), 600);
        say('⚙️ Clunk… whirr… CLICK! Gears mesh, counterweights shift, and far above, the dome’s sunbeam swings down onto the empty pedestal!');
        toast('⚙️ The machine wakes!');
      }
    }
  }

  if (state.room === 'dome') {
    if (hs.id === 'chimes') openChimes();
    else if (hs.id === 'pedestal' || hs.id === 'waxbox') {
      if (f.waxMelted) {
        if (hs.id === 'waxbox' && !state.inv.includes('greatkey')) {
          give('greatkey');
          say('🗝️ The great winding key! Heavy as a hammer, warm from the sun. The dome clock is waiting.');
        } else say('☀️ The splitter holds the beam steady; the wax box gapes open and empty.');
      } else if (using === 'splitter' || (hs.id === 'pedestal' && state.inv.includes('splitter') && !using)) {
        if (!f.machineOn) {
          deny('☀️ You set the splitter down… but the sunbeam isn’t reaching the pedestal yet. The machine below must swing it into place first (mend and wind it in room 2).');
        } else {
          f.beamPlaced = true;
          f.waxMelted = true;
          state.inv = state.inv.filter((i) => i !== 'splitter');
          consumeSelection();
          sfx.melt();
          say('☀️ The splitter catches the beam and bends it onto the wax seal. It softens, slumps, and drips away — the great key is free!');
          toast('🕯️ Wax melted! Take the key');
        }
      } else if (hs.id === 'waxbox') {
        learn('wax');
        deny('🕯️ Beeswax, hard as stone, sealing the great key inside. Prying won’t work — but focused sunlight melts wax. The plaque says: “for the keeper who can bend sunlight.”');
      } else {
        deny('🏛️ An empty pedestal, exactly where the sunbeam wants to land. Something that bends light belongs here.');
      }
    } else if (hs.id === 'clock') {
      if (f.domeOpen) say('🔔 The dome clock ticks contentedly, its work done. The hatch stands open!');
      else if (!f.keyInserted) {
        if (using === 'greatkey') {
          f.keyInserted = true;
          consumeSelection();
          sfx.clunk();
          say(`🗝️ The great key slides home with a satisfying clunk. Now wind it — ${WIND_TURNS_NEEDED} full turns. Click the clock!`);
          toast('🗝️ Key inserted — wind it!');
        } else deny('🕰️ The dome clock’s square socket is empty. It wants its great winding key — sealed away somewhere in this gallery.');
      } else {
        f.windTurns += 1;
        sfx.wind();
        if (f.windTurns >= WIND_TURNS_NEEDED) {
          f.domeOpen = true;
          sfx.bell();
          say('🔔 CLANG… whirr… The counterweights rise, the great glass dome swings open, and blue sky pours in. Climb out!');
          toast('☀️ THE DOME IS OPEN!');
        } else {
          say(`🗝️ Turn ${f.windTurns} of ${WIND_TURNS_NEEDED}… the counterweights groan upward. Keep winding!`);
        }
      }
    } else if (hs.id === 'hatch') {
      if (f.domeOpen) escape();
      else deny('🔒 The dome hatch is sealed by the clockwork. Only winding the dome clock with its great key will open it — no amount of pushing helps.');
    }
  }
  render();
}

function escape() {
  state.flags.escaped = true;
  state.won = true;
  state.elapsed = elapsedSeconds();
  startedAt = null;
  clearSave();
  sfx.win();
  setTimeout(() => sfx.bell(), 700);
  const [grade, praise] = gradeFor(state.elapsed, state.hintsUsed);
  $('win-art').innerHTML = bannerArt(true);
  $('win-stats').innerHTML = `⏱ Escaped in <b>${fmt(state.elapsed)}</b> &nbsp;·&nbsp; 💡 Hints used: <b>${state.hintsUsed}</b>`;
  $('win-grade').innerHTML = `${grade}<small>${praise}</small>`;
  $('win').hidden = false;
  render();
}

/* ---------- overlays / puzzle modals ---------- */
function openOverlay(title, html) {
  $('overlay-title').textContent = title;
  $('overlay-body').innerHTML = html;
  $('overlay').hidden = false;
  $('overlay-close').focus();
}
function closeOverlay() {
  $('overlay').hidden = true;
  render();
}

let keypadEntry = '';
function openKeypad(preset = '') {
  keypadEntry = preset;
  const draw = () => {
    const shown = (keypadEntry + '••••').slice(0, 4).split('').join(' ');
    openOverlay('🔒 Keypad safe', `
      <p>A brass keypad, four digits. The gardener’s verse holds the combination —
      read the almanac on the lectern if you haven’t. Type digits or click.</p>
      <div id="keypad-display">${shown}</div>
      <div id="keypad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map((k) =>
          `<button type="button" class="keypad-key" data-key="${k}">${k}</button>`).join('')}
      </div>
      <p id="keypad-msg" style="text-align:center;font-weight:bold"></p>`);
    document.querySelectorAll('.keypad-key').forEach((btn) => {
      btn.addEventListener('click', () => pressKey(btn.dataset.key));
    });
  };
  const pressKey = (key) => {
    sfx.keypad();
    if (key === 'C') keypadEntry = '';
    else if (key === '⌫') keypadEntry = keypadEntry.slice(0, -1);
    else if (keypadEntry.length < 4) keypadEntry += key;
    if (keypadEntry.length === 4) {
      if (keypadEntry === SAFE_CODE) {
        state.flags.safeOpen = true;
        sfx.unlock();
        closeOverlay();
        say('🔓 Click… thunk! The safe swings open. Inside, on green baize, lies a crystal prism. Click the safe to take it.');
        toast('🔓 Safe open!');
        render();
        return;
      }
      sfx.denied();
      draw();
      $('keypad-msg').textContent = '❌ Wrong combination — the keypad buzzes. The almanac verse counts it out: orchids, ferns, palm, bells.';
      $('keypad-display').classList.add('shake');
      keypadEntry = '';
      return;
    }
    draw();
  };
  draw();
  openKeypad.press = pressKey;
}

let chimeProgress = [];
function openChimes() {
  learn('plaque');
  const already = state.inv.includes('mirror') || state.inv.includes('splitter') || state.flags.beamPlaced;
  chimeProgress = [];
  openOverlay('🎐 Wind chimes', `
    <p>A brass plaque reads: <span class="verse" style="display:block;margin:8px 0">
    “Ring the morning in: <b>Sun</b>, then <b>Leaf</b>, then <b>Rain</b>, then <b>Sun</b> again, and last the <b>Bell</b>.”</span></p>
    <div id="chimes">
      ${CHIMES.map((c) => `<button type="button" class="chime" data-chime="${c.id}" style="background:${c.color}">
        <span class="chime-icon">${c.icon}</span>${c.name.split(' ')[0]}</button>`).join('')}
    </div>
    <div id="chime-progress">${already ? '✓ melody already rung' : '♪ · · · · ·'}</div>
    <p style="text-align:center">
      <button type="button" class="big-btn secondary" id="chime-listen">▶ Listen to the melody</button>
    </p>
    <p id="chime-msg" style="text-align:center;font-weight:bold">${already ? 'The drawer below stands open and empty.' : ''}</p>`);
  const ring = (id, fromListen = false) => {
    const chime = CHIMES.find((c) => c.id === id);
    sfx.chime(chime.freq);
    const btn = document.querySelector(`[data-chime="${id}"]`);
    if (btn) {
      btn.classList.add('ringing');
      setTimeout(() => btn.classList.remove('ringing'), 420);
    }
    if (fromListen || already) return;
    chimeProgress.push(id);
    const expected = CHIME_MELODY[chimeProgress.length - 1];
    if (id !== expected) {
      sfx.denied();
      chimeProgress = [];
      $('chime-progress').textContent = '♪ · · · · ·';
      $('chime-msg').textContent = '❌ A discordant clang — the chimes fall silent. Start again: Sun, Leaf, Rain, Sun, Bell. (Or press Listen.)';
      return;
    }
    $('chime-progress').textContent = '♪ ' + CHIME_MELODY.map((_, i) => (i < chimeProgress.length ? '●' : '·')).join(' ');
    if (chimeProgress.length === CHIME_MELODY.length) {
      sfx.unlock();
      give('mirror');
      closeOverlay();
      say('🎐 The melody rings true — and a hidden drawer springs open below the chimes: a polished mirror in a brass ring!');
      render();
    }
  };
  document.querySelectorAll('[data-chime]').forEach((btn) => {
    btn.addEventListener('click', () => ring(btn.dataset.chime));
  });
  $('chime-listen').addEventListener('click', () => {
    CHIME_MELODY.forEach((id, i) => setTimeout(() => ring(id, true), i * 620));
  });
}

function openGears() {
  openOverlay('⚙️ Fit the missing gear', `
    <p>The empty axle is stamped with a bold <b>“12”</b>. Three loose gears lie on the
    workbench. Count the teeth — only one will mesh with its neighbours.</p>
    <div id="gear-choices">
      ${GEAR_CHOICES.map((g) => `<button type="button" class="gear-choice" data-teeth="${g.teeth}">
        <svg width="110" height="110" viewBox="0 0 120 120">${gearSVG(60, 60, 52, g.teeth, '#d9a441')}</svg>
        ${g.label}</button>`).join('')}
    </div>
    <p id="gear-msg" style="text-align:center;font-weight:bold"></p>`);
  document.querySelectorAll('.gear-choice').forEach((btn) => {
    btn.addEventListener('click', () => {
      const teeth = Number(btn.dataset.teeth);
      if (teeth === GEAR_TEETH_NEEDED) {
        state.flags.gearFitted = true;
        sfx.gear();
        closeOverlay();
        say('⚙️ The 12-tooth gear slides on and meshes perfectly with both neighbours. Now oil and turn the crank to wake the machine!');
        toast('⚙️ Gear fitted!');
        render();
      } else {
        sfx.denied();
        $('gear-msg').textContent = teeth < GEAR_TEETH_NEEDED
          ? `❌ The ${teeth}-tooth gear wobbles on the axle and doesn’t reach its neighbours. The stamp says 12.`
          : `❌ The ${teeth}-tooth gear jams solid against its neighbours. The stamp says 12 — count again.`;
      }
    });
  });
}

function openJournal() {
  const entries = state.journal.length
    ? state.journal.map((id) => `<div class="journal-entry"><b>${JOURNAL_CLUES[id].title}</b><br>${JOURNAL_CLUES[id].body}</div>`).join('')
    : '<p>No clues yet. Examine the almanac, plaques and machinery — anything you learn is written here.</p>';
  openOverlay('📓 Clue journal', entries);
}

function openHint() {
  const objective = currentObjective(state);
  const level = Math.min((state.hintLevels[objective.id] || 0) + 1, 3);
  if ((state.hintLevels[objective.id] || 0) < 3) {
    state.hintLevels[objective.id] = level;
    state.hintsUsed += 1;
  }
  const shown = objective.hints.slice(0, state.hintLevels[objective.id]);
  openOverlay('💡 Hint', `
    <p><b>Objective:</b> ${objective.text}</p>
    ${shown.map((h, i) => `<div class="hint-level"><b>Hint ${i + 1}:</b> ${h}</div>`).join('')}
    <p>${state.hintLevels[objective.id] < 3
      ? 'Press <b>H</b> again for a stronger hint (each counts toward your grade).'
      : 'That’s the full solution for this step — you’ve got this!'}</p>`);
  render();
}

function openHelp() {
  openOverlay('🌿 How to play', `
    <p>Escape the glasshouse before the noon bell: mend the clockwork machine,
    bend the sunbeam, wind the dome clock, and climb out.</p>
    <ul>
      <li>🖱 Click glowing hotspots to examine, take and use things.</li>
      <li>🎒 Click an inventory item to select it, then click its target.
          Click a second item to try combining them.</li>
      <li>⌨ <b>1 2 3</b> rooms · <b>J</b> journal · <b>H</b> graded hint ·
          <b>M</b> mute · <b>Esc</b> close · <b>Tab</b> walks every hotspot ·
          digits type on the keypad.</li>
      <li>📓 Every clue you find is kept in the journal. There are no dead ends:
          wrong tries always tell you why.</li>
      <li>💾 Your escape auto-saves; Continue resumes it after a reload.</li>
    </ul>`);
}

/* ---------- start / presets ---------- */
function begin(fresh = true) {
  if (fresh) state = freshState();
  state.playing = true;
  startedAt = Date.now();
  $('intro').hidden = true;
  $('win').hidden = true;
  startAmbience();
  say('🌅 Dawn. The doors are sealed, the machine is haywire, and the noon bell is coming. Start with the Palm Court — find a tool.');
  render();
}

function applyShot(preset) {
  // Deterministic screenshot states: ?shot=start|play|puzzle|gears|end
  state = freshState();
  state.playing = true;
  state.elapsed = 277;
  startedAt = null;
  if (preset === 'start') {
    $('intro').hidden = false;
    $('btn-continue').hidden = true;
    render();
    return;
  }
  $('intro').hidden = true;
  if (preset === 'play') {
    state.room = 'boiler';
    state.inv = ['shears', 'oil', 'prism'];
    state.flags.vineCut = true;
    state.flags.steamVented = true;
    state.flags.safeOpen = true;
    state.journal = ['almanac', 'gauge'];
    say('♨️ Steam vented, hatch searched, safe cracked. Next: the wind chimes in the Dome Gallery.');
    render();
  } else if (preset === 'puzzle') {
    state.room = 'palm';
    state.inv = ['shears', 'oil'];
    state.flags.vineCut = true;
    state.flags.steamVented = true;
    state.journal = ['almanac'];
    say('🔒 The gardener’s keypad safe. The almanac verse counts out the combination…');
    render();
    openKeypad('37');
  } else if (preset === 'gears') {
    state.room = 'boiler';
    state.inv = ['shears', 'oil'];
    state.flags.vineCut = true;
    state.flags.steamVented = true;
    state.journal = ['almanac', 'axle'];
    say('⚙️ One axle stands empty, stamped “12”. Which loose gear belongs there?');
    render();
    openGears();
  } else if (preset === 'end') {
    state.room = 'dome';
    state.inv = ['shears', 'greatkey'];
    Object.assign(state.flags, {
      vineCut: true, steamVented: true, safeOpen: true, gearFitted: true,
      crankOiled: true, machineOn: true, beamPlaced: true, waxMelted: true,
      domeOpen: true, keyInserted: true, windTurns: 3,
    });
    state.elapsed = 384;
    state.hintsUsed = 2;
    render();
    escape();
  }
}

/* ---------- wiring ---------- */
function init() {
  $('intro-art').innerHTML = bannerArt(false);
  document.querySelectorAll('.room-tab').forEach((tab) => {
    tab.addEventListener('click', () => goRoom(tab.dataset.room));
  });
  $('btn-journal').addEventListener('click', openJournal);
  $('btn-hint').addEventListener('click', openHint);
  $('btn-help').addEventListener('click', openHelp);
  $('btn-mute').addEventListener('click', () => {
    setMuted(!isMuted());
    if (!isMuted()) startAmbience();
    render();
  });
  $('overlay-close').addEventListener('click', closeOverlay);
  $('overlay').addEventListener('click', (e) => { if (e.target === $('overlay')) closeOverlay(); });
  $('btn-start').addEventListener('click', () => { clearSave(); begin(true); });
  $('btn-again').addEventListener('click', () => { clearSave(); begin(true); });
  $('btn-continue').addEventListener('click', () => {
    const saved = loadSave();
    if (saved) {
      state = { ...freshState(), ...saved, flags: { ...freshState().flags, ...saved.flags } };
      state.playing = true;
      startedAt = Date.now();
      $('intro').hidden = true;
      startAmbience();
      say('↩ Welcome back, keeper. The noon bell is still coming — pick up where you left off.');
      render();
    }
  });

  document.addEventListener('keydown', (e) => {
    const overlayOpen = !$('overlay').hidden;
    if (e.key === 'Escape' && overlayOpen) { closeOverlay(); return; }
    if (overlayOpen && /^[0-9]$/.test(e.key) && openKeypad.press && $('overlay-title').textContent.includes('Keypad')) {
      openKeypad.press(e.key);
      return;
    }
    if (overlayOpen) return;
    if (!$('intro').hidden || !$('win').hidden) return;
    if (e.key === '1') goRoom('palm');
    else if (e.key === '2') goRoom('boiler');
    else if (e.key === '3') goRoom('dome');
    else if (e.key === 'j' || e.key === 'J') openJournal();
    else if (e.key === 'h' || e.key === 'H') openHint();
    else if (e.key === 'm' || e.key === 'M') $('btn-mute').click();
  });

  setInterval(() => { $('clock').textContent = `⏱ ${fmt(elapsedSeconds())}`; }, 500);

  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) {
    applyShot(shot);
    $('clock').textContent = `⏱ ${fmt(elapsedSeconds())}`;
    return;
  }
  const saved = loadSave();
  if (saved && saved.playing && !saved.won) $('btn-continue').hidden = false;
  $('intro').hidden = false;
  render();
}

init();
