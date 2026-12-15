// The twelve harbour levels. Each level is a palette, a landmark, three shop
// signs and a list of difference specs: [feature, changed value, label].
// differences.js turns a spec into a clickable spot on the drawn scene.
// Counts: 7+5+5+6+6+6+6+6+6+6+6+7 = 72 differences in the campaign.

export const LEVELS = [
  {
    name: 'Dawn Harbour', seed: 1101, time: 210, landmark: 'lighthouse',
    signs: ['FISH', 'TEA', 'SAILS'],
    palette: { skyTop: '#35b6dd', skyBottom: '#ffe9b8', sea: '#0e7fa8', quay: '#eec27f', hill: '#5da85c', sun: '#ffd23f', cloud: '#ffffff', night: false,
      walls: ['#fff0c8', '#ffc9a8', '#bfe8cf', '#ffd3dd'], roofs: ['#e94f37', '#0f8a7a', '#e76f51', '#2e5a8a'] },
    diffs: [
      ['sail', '#2a9d8f', 'The big sail changed colour'],
      ['sign0', 'CRAB', 'A shop sign says something else'],
      ['cat', false, 'The quay cat vanished'],
      ['birds', 2, 'One gull flew away'],
      ['lanternOff', 2, 'A lantern went missing'],
      ['door', '#e94f37', 'A door was repainted'],
      ['barrels', 2, 'One barrel rolled off'],
    ],
  },
  {
    name: 'Fish Market', seed: 2202, time: 180, landmark: 'crane',
    signs: ['FISH', 'CRAB', 'NETS'],
    palette: { skyTop: '#7ec8e3', skyBottom: '#e8f7ff', sea: '#1d8fb0', quay: '#dfc08a', hill: '#6aa84f', sun: '#ffcf3f', cloud: '#ffffff', night: false,
      walls: ['#e8f4ff', '#fff3d6', '#ffe0d6', '#e3f2d9'], roofs: ['#457b9d', '#e94f37', '#2a9d8f', '#f28c28'] },
    diffs: [
      ['goods', '#7bc950', 'The market fruit changed'],
      ['awning', '#2a9d8f', 'The stall awning changed colour'],
      ['cloudOff', 1, 'A cloud drifted away'],
      ['hull', '#e94f37', 'The boat hull was repainted'],
      ['hat', '#2a9d8f', 'A hat changed colour'],
    ],
  },
  {
    name: 'Lighthouse Point', seed: 3303, time: 180, landmark: 'lighthouse',
    signs: ['LIGHT', 'KEEP', 'BOATS'],
    palette: { skyTop: '#6fb7e8', skyBottom: '#fff1c9', sea: '#1787a8', quay: '#e6cf9e', hill: '#5e9c5f', sun: '#ffd23f', cloud: '#ffffff', night: false,
      walls: ['#ffffff', '#ffe8ec', '#fff3d6', '#d9f0e3'], roofs: ['#c73e2e', '#457b9d', '#e76f51', '#2a9d8f'] },
    diffs: [
      ['beam', false, 'The lighthouse beam went out'],
      ['stripe', '#2a9d8f', 'A lighthouse stripe changed'],
      ['reflection', false, 'The boat lost its reflection'],
      ['fruit', false, 'The tree lost its fruit'],
      ['sign1', 'INN', 'A shop sign says something else'],
    ],
  },
  {
    name: 'Tea Terrace', seed: 4404, time: 190, landmark: 'dome',
    signs: ['TEA', 'CAKES', 'BOOKS'],
    palette: { skyTop: '#a8dcf0', skyBottom: '#ffe9d6', sea: '#35a7c4', quay: '#eccfa0', hill: '#84b96a', sun: '#ffd968', cloud: '#ffffff', night: false,
      walls: ['#fff0e0', '#e8f4ff', '#ffe8ec', '#fff3d6'], roofs: ['#b5654d', '#7fb069', '#e94f37', '#457b9d'] },
    diffs: [
      ['flowers', '#ffd23f', 'The flower boxes changed colour'],
      ['extraWindow', true, 'A new window appeared'],
      ['smoke', false, 'The chimney smoke stopped'],
      ['flagOff', 4, 'A bunting flag is missing'],
      ['crate', '#2a9d8f', 'A crate was repainted'],
      ['boatFlag', '#e94f37', 'The boat flag changed colour'],
    ],
  },
  {
    name: 'Rainy Sail Dock', seed: 5505, time: 190, landmark: 'crane', dressing: 'rain',
    signs: ['SAILS', 'ROPE', 'TAR'],
    palette: { skyTop: '#7d93ad', skyBottom: '#c3d2de', sea: '#3d6e8c', quay: '#b8a888', hill: '#5c7a66', sun: '#e8e0c8', cloud: '#93a7ba', night: false,
      walls: ['#e8ddd2', '#f2e8d8', '#d8e2ea', '#e8d8dc'], roofs: ['#2a7a72', '#c05a3e', '#3d5a7a', '#a83a2e'] },
    diffs: [
      ['roof', '#5b4a8a', 'A roof was re-tiled'],
      ['litWindow', 5, 'A window lit up'],
      ['person', false, 'A harbour walker vanished'],
      ['cloudShift', true, 'A cloud moved'],
      ['sign2', 'OIL', 'A shop sign says something else'],
      ['lanternColour', '#ef476f', 'One lantern changed colour'],
    ],
  },
  {
    name: 'Clocktower Square', seed: 6606, time: 185, landmark: 'clock',
    signs: ['CLOCK', 'POST', 'MAPS'],
    palette: { skyTop: '#7ec8e3', skyBottom: '#fff3d6', sea: '#2e9db8', quay: '#e8c98f', hill: '#7fb069', sun: '#ffd23f', cloud: '#ffffff', night: false,
      walls: ['#fff3d6', '#d9f0e3', '#ffe8ec', '#e8f4ff'], roofs: ['#457b9d', '#c73e2e', '#2a9d8f', '#e76f51'] },
    diffs: [
      ['clockHour', 9, 'The clock tells a different time'],
      ['shadow', false, 'A building shadow vanished'],
      ['sail', '#457b9d', 'The big sail changed colour'],
      ['catColour', '#f28c28', 'The cat changed colour'],
      ['litWindow', 9, 'A window went dark'],
      ['barrels', 4, 'An extra barrel appeared'],
    ],
  },
  {
    name: 'Night Lanterns', seed: 7707, time: 185, landmark: 'dome',
    signs: ['SOUP', 'INN', 'LAMPS'],
    palette: { skyTop: '#35507a', skyBottom: '#8a6a9e', sea: '#24506e', quay: '#b08d5f', hill: '#3d5a4c', sun: '#f4f1de', cloud: '#5a6f96', night: true,
      walls: ['#f2d8b3', '#e8c9a8', '#dcc7e8', '#f7e3c3'], roofs: ['#8a4a5a', '#3d5a80', '#6a4a7a', '#98442e'] },
    diffs: [
      ['lanternOff', 5, 'A lantern went missing'],
      ['litWindow', 3, 'A window went dark'],
      ['sign0', 'STEW', 'A shop sign says something else'],
      ['rays', false, 'The moon lost its halo rays'],
      ['goods', '#ef476f', 'The market fruit changed'],
      ['door', '#ffd23f', 'A door was repainted'],
    ],
  },
  {
    name: 'Ferry Pier', seed: 8808, time: 185, landmark: 'ferry',
    signs: ['FERRY', 'CAFE', 'TIX'],
    palette: { skyTop: '#6fb7e8', skyBottom: '#e8f7ff', sea: '#1787a8', quay: '#dfc08a', hill: '#5e9c5f', sun: '#ffcf3f', cloud: '#ffffff', night: false,
      walls: ['#e8f4ff', '#ffffff', '#fff3d6', '#ffe0d6'], roofs: ['#1d7a8c', '#e94f37', '#f28c28', '#457b9d'] },
    diffs: [
      ['boatShift', true, 'The little boat moved'],
      ['buoy', '#ffd23f', 'The buoy changed colour'],
      ['awning', '#457b9d', 'The stall awning changed colour'],
      ['birds', 4, 'An extra gull arrived'],
      ['flagColour', '#17324f', 'One bunting flag changed colour'],
      ['extraWindow', true, 'A new window appeared'],
    ],
  },
  {
    name: 'Morning Market', seed: 9909, time: 180, landmark: 'dome', dressing: 'market',
    signs: ['BREAD', 'PIES', 'MILK'],
    palette: { skyTop: '#4fb8d4', skyBottom: '#fff3c9', sea: '#1d9db0', quay: '#f0d49a', hill: '#6ab86a', sun: '#ffe14d', cloud: '#ffffff', night: false,
      walls: ['#ffe3ec', '#fff3d6', '#ffe9d2', '#d9f0e3'], roofs: ['#e94f37', '#f28c28', '#2a9d8f', '#ef476f'] },
    diffs: [
      ['sign0', 'CAKES', 'A shop sign says something else'],
      ['flowers', '#ef476f', 'The flower boxes changed colour'],
      ['fruit', false, 'The tree lost its fruit'],
      ['hull', '#5b4a8a', 'The boat hull was repainted'],
      ['smoke', false, 'The chimney smoke stopped'],
      ['hat', '#ffd23f', 'A hat changed colour'],
    ],
  },
  {
    name: 'Observatory Hill', seed: 10110, time: 180, landmark: 'observatory',
    signs: ['STARS', 'MAPS', 'TEA'],
    palette: { skyTop: '#5a7fb8', skyBottom: '#f2c49b', sea: '#24506e', quay: '#d9b57f', hill: '#4a7a5c', sun: '#ffb703', cloud: '#f7e3c3', night: false,
      walls: ['#f7e3c3', '#e8f4ff', '#ffe8ec', '#fff3d6'], roofs: ['#3d5a80', '#8a4a5a', '#2a9d8f', '#c73e2e'] },
    diffs: [
      ['rays', false, 'The sun lost its rays'],
      ['cloudOff', 0, 'A cloud drifted away'],
      ['litWindow', 7, 'A window lit up'],
      ['reflection', false, 'The boat lost its reflection'],
      ['crate', '#e94f37', 'A crate was repainted'],
      ['sign1', 'CHART', 'A shop sign says something else'],
    ],
  },
  {
    name: 'Festival Quay', seed: 11111, time: 175, landmark: 'clock', dressing: 'flags',
    signs: ['MUSIC', 'FLAGS', 'CIDER'],
    palette: { skyTop: '#5fb2e8', skyBottom: '#ffe3f0', sea: '#2e9db8', quay: '#eccd92', hill: '#6ab86a', sun: '#ffd23f', cloud: '#ffffff', night: false,
      walls: ['#fff3d6', '#ffe3ec', '#d9f0e3', '#e3f0ff'], roofs: ['#e94f37', '#f28c28', '#457b9d', '#2a9d8f'] },
    diffs: [
      ['flagOff', 2, 'A bunting flag is missing'],
      ['goods', '#457b9d', 'The market fruit changed'],
      ['cat', false, 'The quay cat vanished'],
      ['roof', '#17324f', 'A roof was re-tiled'],
      ['boatFlag', '#2a9d8f', 'The boat flag changed colour'],
      ['lanternOff', 1, 'A lantern went missing'],
    ],
  },
  {
    // The finale is the harbour after dark: indigo dusk sky, a full moon
    // where the sun sat all campaign, fireworks, glowing lanterns and lit
    // windows. Its seven differences are spread one per corner of the
    // panel — moon, sign, lantern string, atlas ring, stall, cat, sail —
    // so found markers never pile up over an unfound difference.
    name: 'Grand Atlas Finale', seed: 12112, time: 175, landmark: 'atlas', dressing: 'finale',
    signs: ['ATLAS', 'LAMPS', 'HARBOUR'],
    palette: { skyTop: '#27355e', skyBottom: '#e8836b', sea: '#1d4e6e', quay: '#a87f52', hill: '#2e4a44', sun: '#f7ead1', cloud: '#4a5a86', night: true,
      walls: ['#f7e3c3', '#f2d0b8', '#e8d8f0', '#f7ecc8'], roofs: ['#8a3b4a', '#1f6a6a', '#a8542e', '#2e4a7a'] },
    diffs: [
      ['rays', false, 'The moon lost its halo'],
      ['sign0', 'GLOBE', 'A shop sign says something else'],
      ['lanternOff', 3, 'A lantern went missing'],
      ['stripe', '#ffd23f', 'The atlas ring changed colour'],
      ['goods', '#7bc950', 'The market fruit changed'],
      ['cat', false, 'The quay cat vanished'],
      ['sail', '#ffd23f', 'The big sail turned gold'],
    ],
  },
];

export const TOTAL_DIFFERENCES = LEVELS.reduce((sum, level) => sum + level.diffs.length, 0);
export const HINTS_PER_LEVEL = 3;
