// Difference specs become clickable spots. The left panel is painted from
// baseState(); the right panel from mutatedState(), where each spec writes
// exactly one field. Click detection is a radius test in scene coordinates,
// so a find registers from either picture at the same spot.

export function baseState(level, scene) {
  return {
    sail: '#e94f37',
    hull: '#1d7a8c',
    boatFlag: '#ffd968',
    boatShift: false,
    signs: [...level.signs],
    lit: [...scene.litPattern],
    extraWindow: false,
    lanternOff: -1,
    lanternColour: '#ffb703',
    birds: 3,
    cloudOff: -1,
    cloudShift: false,
    cat: true,
    catColour: '#3b3b4f',
    barrels: 3,
    crate: '#c98a4b',
    awning: '#e94f37',
    door: '#2a9d8f',
    roof: null,
    flagOff: -1,
    flagColour: '#457b9d',
    flowers: '#e94f37',
    fruit: true,
    clockHour: 4,
    beam: true,
    stripe: '#e94f37',
    smoke: true,
    reflection: true,
    shadow: true,
    hat: '#e94f37',
    person: true,
    rays: true,
    goods: '#f28c28',
    buoy: '#e94f37',
  };
}

function applySpec(state, feature, value) {
  if (feature === 'sign0') state.signs[0] = value;
  else if (feature === 'sign1') state.signs[1] = value;
  else if (feature === 'sign2') state.signs[2] = value;
  else if (feature === 'litWindow') state.lit[value] = !state.lit[value];
  else state[feature] = value;
}

export function mutatedState(level, scene, diffs) {
  const state = baseState(level, scene);
  for (const diff of diffs) applySpec(state, diff.feature, diff.value);
  return state;
}

function anchorFor(scene, feature, value) {
  if (feature === 'litWindow') {
    const w = scene.windows[value];
    return { x: w.x + w.w / 2, y: w.y + w.h / 2, r: 38 };
  }
  if (feature === 'lanternOff') {
    const lantern = scene.lanterns[value];
    return { x: lantern.x, y: lantern.y + 12, r: 36 };
  }
  if (feature === 'flagOff') {
    const flag = scene.flags[value];
    return { x: flag.x, y: flag.y, r: 36 };
  }
  if (feature === 'cloudOff') {
    const cloud = scene.clouds[value];
    return { x: cloud.x + 30, y: cloud.y, r: 48 };
  }
  if (feature === 'birds' && value > 3) {
    return { x: scene.birds[3].x, y: scene.birds[3].y, r: 38 };
  }
  if (feature === 'barrels' && value > 3) {
    return { x: scene.barrels[3].x + 15, y: scene.barrels[3].y + 20, r: 40 };
  }
  const anchor = scene.anchors[feature];
  if (!anchor) throw new Error(`No scene anchor for difference feature: ${feature}`);
  return { ...anchor };
}

export function resolveDifferences(level, scene) {
  return level.diffs.map(([feature, value, label], index) => {
    const anchor = anchorFor(scene, feature, value);
    return {
      id: `${level.name}-${index}`,
      index, feature, value, label,
      x: anchor.x, y: anchor.y, r: anchor.r,
      found: false,
    };
  });
}

export function findDifferenceAt(diffs, sceneX, sceneY) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of diffs) {
    if (diff.found) continue;
    const distance = Math.hypot(sceneX - diff.x, sceneY - diff.y);
    if (distance <= diff.r && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

export function isAlreadyFound(diffs, sceneX, sceneY) {
  return diffs.some((diff) => diff.found
    && Math.hypot(sceneX - diff.x, sceneY - diff.y) <= diff.r);
}
