// Builds one harbour-town scene from a level seed and paints it. Both panels
// share this layout; the right panel is painted with a mutated state, so a
// difference is exactly one state field changing (see differences.js).

import {
  seededRandom, fillRounded, roundedRect, circle, ellipse, line,
  drawSun, drawCloud, drawBird, drawWindow, drawDoor, drawAwning, drawSign,
  drawLantern, drawBoat, drawBarrel, drawCrate, drawCat, drawPerson,
  drawTree, drawStall, drawBunting, drawCompassRose, drawGlobeBalloon,
} from './objects.js';

export const SCENE_W = 560;
export const SCENE_H = 548;
const QUAY_Y = 428;
const WATER_Y = 478;

export function buildScene(level) {
  const rand = seededRandom(level.seed);
  const widths = [118, 126, 118, 126];
  const buildings = [];
  let x = 14;
  for (let i = 0; i < 4; i++) {
    const height = 196 + Math.floor(rand() * 52);
    buildings.push({ x, w: widths[i], top: QUAY_Y - height, height });
    x += widths[i] + 8;
  }
  const windows = [];
  const litPattern = [];
  for (const b of buildings) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        windows.push({ x: b.x + 18 + col * (b.w - 62), y: b.top + 46 + row * 52, w: 26, h: 34 });
        litPattern.push(rand() < (level.palette.night ? 0.72 : 0.3));
      }
    }
  }
  const lanterns = [];
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    lanterns.push({
      x: 24 + t * 512,
      y: 138 + Math.sin(t * Math.PI) * 34 + (1 - t) * 10,
    });
  }
  const flags = [];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const px = (1 - t) * (1 - t) * 30 + 2 * (1 - t) * t * 280 + t * t * 530;
    const py = (1 - t) * (1 - t) * 206 + 2 * (1 - t) * t * 252 + t * t * 192;
    flags.push({ x: px, y: py + 9 });
  }
  const finale = level.dressing === 'finale';
  const scene = {
    buildings, windows, litPattern, lanterns, flags,
    // After dark the moon hangs top-left, opposite the daytime sun, and the
    // clouds drift right — the finale silhouette is its own, not a recolour.
    clouds: finale
      ? [{ x: 168, y: 46, s: 0.9 }, { x: 318, y: 34, s: 1.05 }, { x: 436, y: 62, s: 0.74 }]
      : [{ x: 52, y: 56, s: 0.9 }, { x: 232, y: 40, s: 1.1 }, { x: 372, y: 72, s: 0.78 }],
    birds: [{ x: 148, y: 104 }, { x: 204, y: 84 }, { x: 302, y: 112 }, { x: 356, y: 88 }],
    sun: finale ? { x: 78, y: 76 } : { x: 498, y: 62 },
    boat: { x: 344, y: 502 },
    stall: { x: 24, y: 402 },
    cat: { x: 292, y: 452 },
    person: { x: 362, y: 428 },
    tree: { x: 520, y: 430 },
    buoy: { x: 118, y: 516 },
    barrels: [{ x: 448, y: 402 }, { x: 478, y: 402 }, { x: 463, y: 366 }, { x: 494, y: 402 }],
    crate: { x: 404, y: 406 },
    landmark: { x: 478, base: QUAY_Y },
  };
  scene.anchors = buildAnchors(level, scene);
  return scene;
}

function buildAnchors(level, scene) {
  const b = scene.buildings;
  const signCentre = (i) => ({ x: b[i].x + b[i].w / 2, y: b[i].top + 26 });
  return {
    sail: { x: scene.boat.x + 68, y: scene.boat.y - 52, r: 42 },
    hull: { x: scene.boat.x + 50, y: scene.boat.y + 12, r: 40 },
    boatFlag: { x: scene.boat.x + 54, y: scene.boat.y - 92, r: 34 },
    boatShift: { x: scene.boat.x + 50, y: scene.boat.y - 34, r: 52 },
    sign0: { ...signCentre(0), r: 40 },
    sign1: { ...signCentre(1), r: 40 },
    sign2: { ...signCentre(2), r: 40 },
    cat: { x: scene.cat.x + 4, y: scene.cat.y - 8, r: 36 },
    catColour: { x: scene.cat.x + 4, y: scene.cat.y - 8, r: 36 },
    birds: { x: scene.birds[2].x, y: scene.birds[2].y, r: 38 },
    door: { x: b[1].x + b[1].w / 2, y: QUAY_Y - 34, r: 40 },
    barrels: { x: scene.barrels[2].x + 15, y: scene.barrels[2].y + 20, r: 42 },
    goods: { x: scene.stall.x + 55, y: scene.stall.y - 16, r: 42 },
    awning: { x: scene.stall.x + 55, y: scene.stall.y - 62, r: 44 },
    hat: { x: scene.person.x, y: scene.person.y - 44, r: 34 },
    person: { x: scene.person.x, y: scene.person.y - 16, r: 42 },
    beam: { x: 428, y: 108, r: 46 },
    stripe: { x: scene.landmark.x, y: level.landmark === 'atlas' ? 150 : 238, r: 44 },
    reflection: { x: scene.boat.x + 50, y: 536, r: 40 },
    fruit: { x: scene.tree.x, y: scene.tree.y - 70, r: 42 },
    flowers: { x: b[1].x + 31, y: b[1].top + 88, r: 38 },
    extraWindow: { x: b[3].x + b[3].w / 2, y: b[3].top + 122, r: 40 },
    smoke: { x: b[0].x + 88, y: b[0].top - 44, r: 40 },
    crate: { x: scene.crate.x + 18, y: scene.crate.y + 18, r: 38 },
    roof: { x: b[1].x + b[1].w / 2, y: b[1].top - 16, r: 46 },
    shadow: { x: b[2].x + b[2].w + 6, y: QUAY_Y - 6, r: 42 },
    clockHour: { x: scene.landmark.x, y: 168, r: 44 },
    lanternColour: { x: scene.lanterns[4].x, y: scene.lanterns[4].y, r: 36 },
    buoy: { x: scene.buoy.x, y: scene.buoy.y, r: 36 },
    rays: { x: scene.sun.x, y: scene.sun.y, r: 46 },
    cloudShift: { x: scene.clouds[1].x + 30, y: scene.clouds[1].y, r: 48 },
    flagColour: { x: scene.flags[3].x, y: scene.flags[3].y, r: 36 },
  };
}

function drawLandmark(ctx, level, scene, state) {
  const { x, base } = scene.landmark;
  const kind = level.landmark;
  if (kind === 'lighthouse') {
    if (state.beam) {
      ctx.fillStyle = 'rgba(255,220,110,0.4)';
      ctx.beginPath();
      ctx.moveTo(x - 6, 104);
      ctx.lineTo(x - 150, 66);
      ctx.lineTo(x - 150, 148);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      const y = base - (i + 1) * 62;
      const w = 58 - i * 5;
      fillRounded(ctx, x - w / 2, y, w, 64, 4, i % 2 ? state.stripe : '#fff8ea');
    }
    fillRounded(ctx, x - 24, 92, 48, 30, 5, '#17324f');
    circle(ctx, x, 107, 11, '#ffd968');
    ctx.fillStyle = '#c73e2e';
    ctx.beginPath();
    ctx.moveTo(x - 30, 94); ctx.lineTo(x, 64); ctx.lineTo(x + 30, 94);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'clock') {
    fillRounded(ctx, x - 34, 128, 68, base - 128, 6, '#f2d8b3');
    fillRounded(ctx, x - 40, 112, 80, 22, 5, '#457b9d');
    ctx.fillStyle = '#2a5a7a';
    ctx.beginPath();
    ctx.moveTo(x - 42, 114); ctx.lineTo(x, 66); ctx.lineTo(x + 42, 114);
    ctx.closePath(); ctx.fill();
    circle(ctx, x, 72, 6, '#ffd968');
    circle(ctx, x, 168, 31, '#fff8ea');
    ctx.strokeStyle = '#17324f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, 168, 31, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, x + Math.cos(a) * 24, 168 + Math.sin(a) * 24,
        x + Math.cos(a) * 28, 168 + Math.sin(a) * 28, '#17324f', 3);
    }
    const hourA = ((state.clockHour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
    line(ctx, x, 168, x + Math.cos(hourA) * 17, 168 + Math.sin(hourA) * 17, '#17324f', 6);
    line(ctx, x, 168, x + 4, 168 - 24, '#e94f37', 4);
    circle(ctx, x, 168, 4, '#17324f');
    drawWindow(ctx, x - 13, 232, 26, 36, true, '#8a6a4a');
    drawWindow(ctx, x - 13, 300, 26, 36, false, '#8a6a4a');
  } else if (kind === 'crane') {
    line(ctx, x, base, x, 120, '#7a4a2b', 12);
    line(ctx, x, 128, x - 150, 96, '#7a4a2b', 10);
    line(ctx, x, 128, x + 52, 160, '#7a4a2b', 8);
    line(ctx, x - 118, 102, x - 118, 176, '#17324f', 3);
    drawCrate(ctx, x - 138, 176, 40, '#c98a4b');
    line(ctx, x - 40, 112, x, 190, 'rgba(23,50,79,0.6)', 3);
    circle(ctx, x, 122, 10, '#e94f37');
  } else if (kind === 'ferry') {
    fillRounded(ctx, x - 38, 196, 76, base - 196, 8, '#e8f4ff');
    fillRounded(ctx, x - 46, 176, 92, 26, 8, '#1d7a8c');
    fillRounded(ctx, x - 16, 116, 32, 64, 6, '#e94f37');
    fillRounded(ctx, x - 20, 104, 40, 16, 5, '#17324f');
    for (let i = 0; i < 3; i++) circle(ctx, x - 22 + i * 22, 238, 8, '#ffd968');
    for (let i = 0; i < 3; i++) circle(ctx, x - 22 + i * 22, 286, 8, '#9fd4e8');
    line(ctx, x + 30, 176, x + 30, 108, '#7a4a2b', 5);
    ctx.fillStyle = '#ffd968';
    ctx.beginPath();
    ctx.moveTo(x + 30, 108); ctx.lineTo(x + 58, 116); ctx.lineTo(x + 30, 126);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'observatory' || kind === 'atlas' || kind === 'dome') {
    fillRounded(ctx, x - 40, 210, 80, base - 210, 7, '#f2d8b3');
    ctx.fillStyle = kind === 'dome' ? '#2a9d8f' : '#3d5a80';
    ctx.beginPath();
    ctx.arc(x, 212, 46, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    if (kind === 'observatory') {
      line(ctx, x + 6, 178, x + 58, 128, '#17324f', 13);
      line(ctx, x + 48, 138, x + 66, 118, '#ffd968', 9);
    }
    if (kind === 'atlas') {
      // The atlas globe glows against the dusk — the campaign's last light.
      circle(ctx, x, 150, 58, 'rgba(255,205,90,0.20)');
      circle(ctx, x, 150, 46, 'rgba(255,205,90,0.16)');
      circle(ctx, x, 150, 34, '#7ec8e3');
      ellipse(ctx, x - 12, 140, 15, 10, '#7fb069');
      ellipse(ctx, x + 14, 162, 13, 9, '#7fb069');
      ctx.strokeStyle = state.stripe;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(x, 150, 52, 17, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      line(ctx, x, 184, x, 212, '#7a4a2b', 8);
    }
    circle(ctx, x, 160, 6, '#ffd968');
    drawWindow(ctx, x - 13, 258, 26, 36, true, '#8a6a4a');
    drawWindow(ctx, x - 13, 326, 26, 36, false, '#8a6a4a');
  }
}

function drawBuilding(ctx, level, scene, state, index) {
  const b = scene.buildings[index];
  const p = level.palette;
  if (index === 2 && state.shadow) {
    ctx.fillStyle = 'rgba(23,50,79,0.22)';
    ctx.beginPath();
    ctx.moveTo(b.x + b.w, b.top + 30);
    ctx.lineTo(b.x + b.w + 34, QUAY_Y);
    ctx.lineTo(b.x + 20, QUAY_Y);
    ctx.lineTo(b.x + b.w, QUAY_Y);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, b.x + b.w + 8, QUAY_Y - 2, 44, 9, 'rgba(23,50,79,0.25)');
  }
  fillRounded(ctx, b.x, b.top, b.w, b.height, 5, p.walls[index]);
  const roofColour = index === 1 && state.roof ? state.roof : p.roofs[index];
  ctx.fillStyle = roofColour;
  ctx.beginPath();
  ctx.moveTo(b.x - 8, b.top + 6);
  ctx.lineTo(b.x + b.w / 2, b.top - 38);
  ctx.lineTo(b.x + b.w + 8, b.top + 6);
  ctx.closePath();
  ctx.fill();
  fillRounded(ctx, b.x - 8, b.top + 2, b.w + 16, 9, 4, 'rgba(0,0,0,0.16)');
  if (index === 0) {
    fillRounded(ctx, b.x + 76, b.top - 34, 22, 34, 3, '#b5654d');
    if (state.smoke) {
      for (let i = 0; i < 3; i++) {
        circle(ctx, b.x + 88 + i * 9, b.top - 46 - i * 15, 9 + i * 3, 'rgba(255,255,255,0.85)');
      }
    }
  }
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const wi = index * 6 + row * 2 + col;
      const w = scene.windows[wi];
      if (index === 1 && row === 2 && col === 0) continue; // door side stays clear
      drawWindow(ctx, w.x, w.y, w.w, w.h, state.lit[wi], '#8a6a4a');
      if (index === 1 && row === 0) {
        fillRounded(ctx, w.x - 4, w.y + w.h + 4, w.w + 8, 10, 4, '#7a4a2b');
        for (let f = 0; f < 4; f++) circle(ctx, w.x + 3 + f * 8, w.y + w.h + 5, 4.6, state.flowers);
      }
    }
  }
  if (index === 3 && state.extraWindow) {
    const a = scene.anchors.extraWindow;
    drawWindow(ctx, a.x - 14, a.y - 18, 28, 36, true, '#8a6a4a');
  }
  if (index < 3) {
    drawSign(ctx, b.x + 12, b.top + 11, b.w - 24, state.signs[index], '#17324f');
  }
  const doorColours = ['#457b9d', state.door, '#7a4a2b', '#2a9d8f'];
  drawDoor(ctx, b.x + b.w / 2 - 17, QUAY_Y - 66, 34, 66, doorColours[index]);
  drawAwning(ctx, b.x + b.w / 2 - 34, QUAY_Y - 84, 68,
    index % 2 ? '#f2f0e6' : p.roofs[index], index % 2 ? p.roofs[index] : '#f2f0e6');
}

// --- Level dressing: the campaign travels, it does not just recolour. ---
// Every dressing is painted identically into both panels (seeded, no clock),
// so it can never create or hide a difference.

function drawFinaleSky(ctx, level) {
  const rand = seededRandom(level.seed + 77);
  for (let i = 0; i < 80; i++) {
    const x = rand() * SCENE_W;
    const y = rand() * 235;
    const r = 0.9 + rand() * 1.7;
    circle(ctx, x, y, r, `rgba(255,248,220,${0.35 + rand() * 0.6})`);
  }
  // Two firework bursts over the rooftops.
  for (const [cx, cy, radius, colour] of [[206, 82, 46, '#ffd23f'], [338, 56, 36, '#ef476f']]) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const inner = radius * 0.42;
      line(ctx, cx + Math.cos(a) * inner, cy + Math.sin(a) * inner,
        cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, colour, 3.4);
      circle(ctx, cx + Math.cos(a) * (radius + 5), cy + Math.sin(a) * (radius + 5), 2.6, colour);
    }
    circle(ctx, cx, cy, 4.5, '#fff8ea');
  }
}

function drawMoon(ctx, x, y, withHalo, colour) {
  if (withHalo) {
    circle(ctx, x, y, 46, 'rgba(247,234,209,0.20)');
    ctx.strokeStyle = 'rgba(255,217,104,0.9)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 36, y + Math.sin(a) * 36);
      ctx.lineTo(x + Math.cos(a) * 48, y + Math.sin(a) * 48);
      ctx.stroke();
    }
  }
  circle(ctx, x, y, 28, colour);
  circle(ctx, x - 9, y - 6, 6, 'rgba(190,175,140,0.55)');
  circle(ctx, x + 8, y + 10, 4.6, 'rgba(190,175,140,0.5)');
  circle(ctx, x + 13, y - 13, 3.6, 'rgba(190,175,140,0.45)');
}

function drawParasol(ctx, x, y, r, colourA, colourB) {
  line(ctx, x, y, x, QUAY_Y + 4, '#7a4a2b', 5);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.fillStyle = i % 2 ? colourB : colourA;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(23,50,79,0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r, Math.PI, 0);
  ctx.stroke();
  circle(ctx, x, y - r - 3, 4, colourA);
}

function drawMarketDressing(ctx) {
  // Striped market parasols over the quay — morning market, not bakery lane.
  drawParasol(ctx, 164, 374, 48, '#e94f37', '#fff6e5');
  drawParasol(ctx, 268, 380, 42, '#2a9d8f', '#fff6e5');
}

function drawFlagsDressing(ctx, level, scene) {
  const rand = seededRandom(level.seed + 31);
  const colours = ['#e94f37', '#ffd23f', '#2a9d8f', '#457b9d', '#ef476f'];
  for (let i = 0; i < 64; i++) {
    const x = 16 + rand() * (SCENE_W - 32);
    const y = 18 + rand() * 178;
    circle(ctx, x, y, 2.6 + rand() * 1.6, colours[i % colours.length]);
  }
  // Tall festival banners down two building fronts.
  for (const [index, colour] of [[0, '#e94f37'], [2, '#2a9d8f']]) {
    const b = scene.buildings[index];
    const x = b.x + b.w - 24;
    const top = b.top + 46;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + 19, top);
    ctx.lineTo(x + 19, top + 104);
    ctx.lineTo(x + 9.5, top + 88);
    ctx.lineTo(x, top + 104);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x + 9.5, top + 34, 7, '#fff6e5');
    circle(ctx, x + 9.5, top + 62, 4.4, '#ffd23f');
  }
}

function drawRainDressing(ctx, level) {
  // Puddles on the quay stones, then a fine seeded rain over everything.
  for (const [x, rx] of [[96, 44], [238, 56], [392, 48], [506, 38]]) {
    ellipse(ctx, x, QUAY_Y + 34, rx, 8, 'rgba(190,218,240,0.55)');
    ellipse(ctx, x - 12, QUAY_Y + 32, rx * 0.45, 3.4, 'rgba(255,255,255,0.5)');
  }
  const rand = seededRandom(level.seed + 53);
  ctx.strokeStyle = 'rgba(222,238,252,0.38)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 110; i++) {
    const x = rand() * (SCENE_W + 40) - 20;
    const y = rand() * SCENE_H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 15);
    ctx.stroke();
  }
}

export function drawScene(ctx, level, scene, state, timeMs) {
  const p = level.palette;
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, p.skyTop);
  sky.addColorStop(1, p.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  // The sun (and the finale moon) sits in a gold compass rose — the atlas
  // mark stamped on the sky. Losing the rose is the 'rays' difference.
  if (state.rays) {
    drawCompassRose(ctx, scene.sun.x, scene.sun.y, 46,
      level.dressing === 'finale' ? '#ffd968' : '#d99413', '#ffe9a8');
  }
  if (level.dressing === 'finale') {
    drawFinaleSky(ctx, level);
    drawMoon(ctx, scene.sun.x, scene.sun.y, false, p.sun);
  } else {
    drawSun(ctx, scene.sun.x, scene.sun.y, false, p.sun);
  }
  scene.clouds.forEach((cloud, i) => {
    if (state.cloudOff === i) return;
    const shift = state.cloudShift && i === 1 ? 58 : 0;
    drawCloud(ctx, cloud.x + shift, cloud.y, cloud.s, p.cloud);
  });
  for (let i = 0; i < state.birds; i++) {
    const bird = scene.birds[i];
    if (bird) drawBird(ctx, bird.x, bird.y + Math.sin(timeMs / 600 + i) * 2, 1, '#17324f');
  }
  // The atlas-globe balloon, identical in both pictures, drifts high in
  // the centre sky with a slow bob — present in every level, but sized
  // to leave the rooftops and the hunt itself the room.
  drawGlobeBalloon(ctx, 272, 56 + Math.sin(timeMs / 1400) * 4, 39, p.night);
  // Distant green hills behind the rooftops.
  ctx.fillStyle = p.hill;
  ctx.beginPath();
  ctx.moveTo(0, 238);
  ctx.quadraticCurveTo(120, 158, 260, 224);
  ctx.quadraticCurveTo(400, 160, 560, 230);
  ctx.lineTo(560, QUAY_Y);
  ctx.lineTo(0, QUAY_Y);
  ctx.closePath();
  ctx.fill();
  drawLandmark(ctx, level, scene, state);
  for (let i = 0; i < 4; i++) drawBuilding(ctx, level, scene, state, i);
  if (level.dressing === 'flags') drawFlagsDressing(ctx, level, scene);
  // Quay stones.
  ctx.fillStyle = p.quay;
  ctx.fillRect(0, QUAY_Y, SCENE_W, WATER_Y - QUAY_Y);
  ctx.strokeStyle = 'rgba(122,74,43,0.35)';
  ctx.lineWidth = 2;
  for (let x = 28; x < SCENE_W; x += 56) line(ctx, x, QUAY_Y + 4, x - 10, WATER_Y - 4, 'rgba(122,74,43,0.3)', 2);
  line(ctx, 0, QUAY_Y + 2, SCENE_W, QUAY_Y + 2, 'rgba(122,74,43,0.55)', 4);
  // Strings of lanterns and bunting over the street.
  ctx.strokeStyle = 'rgba(23,50,79,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(10, 146);
  ctx.quadraticCurveTo(280, 196, 550, 128);
  ctx.stroke();
  scene.lanterns.forEach((lantern, i) => {
    if (state.lanternOff === i) return;
    const colour = i === 4 ? state.lanternColour : '#ffb703';
    if (level.dressing === 'finale') {
      circle(ctx, lantern.x, lantern.y + 12, 27, 'rgba(255,205,90,0.20)');
    }
    drawLantern(ctx, lantern.x, lantern.y + 12, colour, p.night);
  });
  drawBunting(ctx, 30, 206, 530, 192, 46,
    ['#e94f37', '#ffd23f', '#2a9d8f', '#457b9d', '#ef476f'],
    state.flagOff, { index: 3, colour: state.flagColour });
  if (level.dressing === 'market') drawMarketDressing(ctx);
  // Street life on the quay.
  drawStall(ctx, scene.stall.x, scene.stall.y, state.awning, '#f2f0e6', state.goods);
  drawPerson(ctx, 208, 428, '#457b9d', '#ffd23f', true);
  if (state.person) drawPerson(ctx, scene.person.x, scene.person.y, '#e76f51', state.hat, true);
  if (state.cat) drawCat(ctx, scene.cat.x, scene.cat.y, state.catColour);
  drawTree(ctx, scene.tree.x, scene.tree.y, p.night ? '#2e6a4a' : '#4a9c5c', state.fruit);
  for (let i = 0; i < state.barrels; i++) {
    const barrel = scene.barrels[i];
    if (barrel) drawBarrel(ctx, barrel.x, barrel.y, '#a9713f');
  }
  drawCrate(ctx, scene.crate.x, scene.crate.y, 36, state.crate);
  drawCrate(ctx, scene.crate.x + 6, scene.crate.y - 32, 30, '#c98a4b');
  // Water with moving sparkle, the boat and its reflection.
  const sea = ctx.createLinearGradient(0, WATER_Y, 0, SCENE_H);
  sea.addColorStop(0, p.sea);
  sea.addColorStop(1, '#14607e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, WATER_Y, SCENE_W, SCENE_H - WATER_Y);
  if (level.dressing === 'finale') {
    // Lantern light spilling onto the night water.
    scene.lanterns.forEach((lantern, index) => {
      if (state.lanternOff === index) return;
      for (let i = 0; i < 3; i++) {
        const y = WATER_Y + 10 + i * 17;
        const w = 30 - i * 7;
        fillRounded(ctx, lantern.x - w / 2, y, w, 4.5, 2.2, 'rgba(255,205,90,0.45)');
      }
    });
    fillRounded(ctx, scene.sun.x - 22, WATER_Y + 12, 44, 5, 2.5, 'rgba(247,234,209,0.55)');
    fillRounded(ctx, scene.sun.x - 15, WATER_Y + 30, 30, 4.5, 2.2, 'rgba(247,234,209,0.4)');
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = WATER_Y + 12 + i * 7;
    const x = ((i * 83 + timeMs / 28) % 620) - 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 34, y);
    ctx.stroke();
  }
  const boatX = scene.boat.x + (state.boatShift ? 34 : 0);
  if (state.reflection) {
    ctx.strokeStyle = 'rgba(255,248,234,0.55)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const y = 532 + i * 6;
      ctx.beginPath();
      ctx.moveTo(boatX + 8 + i * 9, y);
      ctx.lineTo(boatX + 92 - i * 9, y);
      ctx.stroke();
    }
    ellipse(ctx, boatX + 50, 530, 46, 6, 'rgba(255,255,255,0.28)');
  }
  drawBoat(ctx, boatX, scene.boat.y, state.hull, state.sail, state.boatFlag);
  // A small distant boat and the harbour buoy.
  ctx.fillStyle = '#457b9d';
  ctx.beginPath();
  ctx.moveTo(28, 508); ctx.lineTo(96, 508); ctx.lineTo(82, 524); ctx.lineTo(42, 524);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.moveTo(62, 506); ctx.lineTo(62, 466); ctx.lineTo(88, 506);
  ctx.closePath(); ctx.fill();
  circle(ctx, scene.buoy.x, scene.buoy.y, 13, state.buoy);
  fillRounded(ctx, scene.buoy.x - 13, scene.buoy.y - 4, 26, 8, 3, '#fff8ea');
  circle(ctx, scene.buoy.x, scene.buoy.y - 16, 5, state.buoy);
  if (level.dressing === 'rain') drawRainDressing(ctx, level);
  // Panel vignette keeps the picture feeling printed, not flat.
  ctx.strokeStyle = 'rgba(23,50,79,0.14)';
  ctx.lineWidth = 10;
  ctx.strokeRect(0, 0, SCENE_W, SCENE_H);
}
