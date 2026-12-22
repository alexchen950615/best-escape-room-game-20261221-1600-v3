// Puzzle chain data for The Clockwork Conservatory: objectives in order,
// three graded hints each, inventory items, and the discoverable clues.
// Every code is written down somewhere in the glasshouse before it is needed.

export const ITEMS = {
  shears:  { icon: '✂️', name: 'Pruning shears', desc: 'Heavy brass shears, still sharp.' },
  oil:     { icon: '🫗', name: 'Oil can', desc: 'A long-spouted can of machine oil.' },
  prism:   { icon: '🔺', name: 'Glass prism', desc: 'A crystal prism that splits sunlight.' },
  mirror:  { icon: '🪞', name: 'Polished mirror', desc: 'A round mirror in a brass ring.' },
  splitter:{ icon: '☀️', name: 'Sunbeam splitter', desc: 'Prism clamped over the mirror: it can bend a sunbeam.' },
  greatkey:{ icon: '🗝️', name: 'Great winding key', desc: 'The dome clock’s key, heavy as a hammer.' },
};

// The gardener's almanac verse (Palm Court lectern) hides the safe code 3-7-1-9.
export const SAFE_CODE = '3719';
// Wind-chime melody (Dome Gallery plaque): Sun, Leaf, Rain, Sun, Bell.
export const CHIME_MELODY = ['sun', 'leaf', 'rain', 'sun', 'bell'];
export const CHIMES = [
  { id: 'sun',  icon: '☀️', name: 'Sun chime',  freq: 1046, color: '#ffd968' },
  { id: 'leaf', icon: '🍃', name: 'Leaf chime', freq: 784,  color: '#a8e063' },
  { id: 'rain', icon: '💧', name: 'Rain chime', freq: 659,  color: '#8fd0f2' },
  { id: 'bell', icon: '🔔', name: 'Bell chime', freq: 523,  color: '#f2c48d' },
];
// Gear fitting: the empty axle is stamped "12" — count the teeth.
export const GEAR_CHOICES = [
  { teeth: 9,  label: '9-tooth gear' },
  { teeth: 12, label: '12-tooth gear' },
  { teeth: 16, label: '16-tooth gear' },
];
export const GEAR_TEETH_NEEDED = 12;
export const WIND_TURNS_NEEDED = 3;

// Objectives advance strictly in this order; `done(state)` decides completion.
export const OBJECTIVES = [
  {
    id: 'shears', text: 'Find a tool in the Palm Court.',
    done: (s) => s.inv.includes('shears') || s.flags.vineCut,
    hints: [
      'The gardener left tools where he worked. Look at the potting bench.',
      'Click the glowing dot on the potting bench in the Palm Court (room 1).',
      'Take the pruning shears from the potting bench, bottom-left of the Palm Court.',
    ],
  },
  {
    id: 'vine', text: 'Cut away whatever is strangling the boiler valve.',
    done: (s) => s.flags.vineCut,
    hints: [
      'Something green is wrapped around the big red valve in Boiler & Gears (room 2).',
      'Select the pruning shears in your inventory, then click the vine on the valve.',
      'Room 2: select ✂️ shears, click the vine-covered valve wheel to cut it free.',
    ],
  },
  {
    id: 'valve', text: 'Vent the steam: turn the freed valve.',
    done: (s) => s.flags.steamVented,
    hints: [
      'The valve wheel can turn now. The pressure gauge is in the red.',
      'Click the red valve wheel in room 2 to vent the steam.',
      'Click the valve: steam vents, pressure falls, and the boiler hatch pops open.',
    ],
  },
  {
    id: 'hatch', text: 'Search the opened boiler hatch.',
    done: (s) => s.inv.includes('oil') || s.flags.crankOiled || s.flags.machineOn,
    hints: [
      'The hatch that popped open is hiding something useful for rusty machinery.',
      'Click the open boiler hatch in room 2.',
      'Take the oil can from the boiler hatch — the crank will need it.',
    ],
  },
  {
    id: 'safe', text: 'Open the gardener’s keypad safe in the Palm Court.',
    done: (s) => s.flags.safeOpen,
    hints: [
      'The code is written down in plain sight. Gardeners keep almanacs…',
      'Read the almanac on the lectern (room 1): its verse counts orchids, ferns, palm and bells.',
      '“Three orchids… seven ferns… one great palm… nine bells” — the code is 3-7-1-9.',
    ],
  },
  {
    id: 'chimes', text: 'Ring the wind chimes in the Dome Gallery in the plaque’s order.',
    done: (s) => s.inv.includes('mirror') || s.inv.includes('splitter') || s.flags.beamPlaced,
    hints: [
      'A brass plaque by the chimes (room 3) names the morning melody. Press “Listen”.',
      'The plaque reads: Sun, Leaf, Rain, Sun, Bell. Ring them in that order.',
      'Click ☀️ Sun, 🍃 Leaf, 💧 Rain, ☀️ Sun, 🔔 Bell — a drawer opens with a mirror.',
    ],
  },
  {
    id: 'combine', text: 'Combine two things that play with sunlight.',
    done: (s) => s.inv.includes('splitter') || s.flags.beamPlaced,
    hints: [
      'A prism splits light; a mirror aims it. Together they could bend a sunbeam.',
      'Click the prism in your inventory, then click the mirror (or the other way round).',
      'Combine 🔺 prism + 🪞 mirror to make the ☀️ sunbeam splitter.',
    ],
  },
  {
    id: 'gear', text: 'Mend the gear train: fit the missing gear.',
    done: (s) => s.flags.gearFitted,
    hints: [
      'One axle in room 2 stands empty, stamped with the size it wants.',
      'Click the empty axle: three loose gears lie nearby. Count their teeth.',
      'The axle is stamped “12” — fit the 12-tooth gear. The others wobble or jam.',
    ],
  },
  {
    id: 'crank', text: 'Oil the rusty crank, then wind the machine awake.',
    done: (s) => s.flags.machineOn,
    hints: [
      'The crank in room 2 is rusted solid. You are carrying exactly the cure.',
      'Select the oil can, click the crank; then click the crank again to turn it.',
      'Oil 🫗 on the crank, then turn it: gears turn and the dome sunbeam swings into place.',
    ],
  },
  {
    id: 'beam', text: 'Bend the sunbeam onto the wax seal in the Dome Gallery.',
    done: (s) => s.flags.waxMelted,
    hints: [
      'The great key is sealed in wax under a pedestal in room 3, and sunlight now reaches it.',
      'Select the sunbeam splitter, then click the wax-sealed key box.',
      'Place the ☀️ splitter on the pedestal: the beam melts the wax and frees the great key.',
    ],
  },
  {
    id: 'key', text: 'Take the great winding key.',
    done: (s) => s.inv.includes('greatkey'),
    hints: [
      'The wax is gone. The key is yours for the taking.',
      'Click the opened key box in room 3.',
      'Take the 🗝️ great winding key from the melted-wax box.',
    ],
  },
  {
    id: 'wind', text: 'Wind the dome clock with the great key — three full turns.',
    done: (s) => s.flags.domeOpen,
    hints: [
      'The dome clock (room 3) is the hatch’s engine. It wants its key, turned fully.',
      'Select the great key, click the dome clock, then keep clicking to wind.',
      'Insert 🗝️ and wind 3 times: counterweights rise and the glass dome opens.',
    ],
  },
  {
    id: 'escape', text: 'Climb out through the open dome hatch!',
    done: (s) => s.flags.escaped,
    hints: [
      'Blue sky, right there. The ladder is waiting.',
      'Click the open dome hatch in room 3.',
      'Click the hatch to climb out before the noon bell. You are free!',
    ],
  },
];

export const JOURNAL_CLUES = {
  almanac: {
    title: '📖 Gardener’s almanac',
    body: '“Three orchids greet the dawn, seven ferns bow low, one great palm keeps watch, and nine bells wait for noon. Count us, keeper, and the safe is yours.”',
  },
  plaque: {
    title: '🎐 Chime plaque',
    body: '“Ring the morning in: Sun, then Leaf, then Rain, then Sun again, and last the Bell.”',
  },
  axle: {
    title: '⚙️ Empty axle',
    body: 'The empty axle is stamped with a bold “12”. Only a gear with exactly that many teeth will mesh.',
  },
  gauge: {
    title: '🧭 Pressure gauge',
    body: 'Red means danger, green means the machine can breathe. Vent first, mend second.',
  },
  wax: {
    title: '🕯️ Wax-sealed key box',
    body: '“For the keeper who can bend sunlight.” The seal is beeswax — heat will undo it.',
  },
};

export function currentObjective(state) {
  return OBJECTIVES.find((o) => !o.done(state)) || OBJECTIVES[OBJECTIVES.length - 1];
}
export function gradeFor(seconds, hintsUsed) {
  const score = seconds + hintsUsed * 45;
  if (score <= 240) return ['S', 'Master gardener of escapes!'];
  if (score <= 420) return ['A', 'Swift and sure-footed.'];
  if (score <= 660) return ['B', 'Out with time to spare.'];
  return ['C', 'Free — just as the bell tolls.'];
}
