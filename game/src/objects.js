// Drawing primitives for the harbour town: every visible object in a panel
// is painted here with plain canvas paths. No images, no fonts, no library.

export function seededRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRounded(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  roundedRect(ctx, x, y, w, h, r);
  ctx.fill();
}

export function circle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawSun(ctx, x, y, withRays, colour) {
  if (withRays) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34);
      ctx.lineTo(x + Math.cos(a) * 47, y + Math.sin(a) * 47);
      ctx.stroke();
    }
  }
  circle(ctx, x, y, 27, colour);
  circle(ctx, x - 8, y - 8, 18, 'rgba(255,255,255,0.35)');
}

export function drawCloud(ctx, x, y, scale, colour) {
  ctx.fillStyle = colour;
  for (const [dx, dy, r] of [[0, 0, 22], [24, -7, 27], [52, 0, 21], [26, 7, 24]]) {
    ctx.beginPath();
    ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  fillRounded(ctx, x - 18 * scale, y - 2 * scale, 92 * scale, 18 * scale, 9 * scale, colour);
}

export function drawBird(ctx, x, y, scale, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 3.4 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

export function drawWindow(ctx, x, y, w, h, lit, frameColour) {
  fillRounded(ctx, x - 3, y - 3, w + 6, h + 6, 4, frameColour);
  fillRounded(ctx, x, y, w, h, 3, lit ? '#ffd968' : '#9fd4e8');
  line(ctx, x + w / 2, y, x + w / 2, y + h, frameColour, 3);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frameColour, 3);
  if (!lit) line(ctx, x + 4, y + h - 5, x + w - 6, y + 5, 'rgba(255,255,255,0.65)', 4);
}

export function drawDoor(ctx, x, y, w, h, colour) {
  fillRounded(ctx, x - 4, y - 4, w + 8, h + 4, 6, '#fff8ea');
  fillRounded(ctx, x, y, w, h, 5, colour);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  roundedRect(ctx, x + 6, y + 8, w - 12, h * 0.42, 4);
  ctx.stroke();
  circle(ctx, x + w - 9, y + h * 0.55, 3.4, '#ffd968');
}

export function drawAwning(ctx, x, y, w, colourA, colourB) {
  const stripes = 6;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? colourB : colourA;
    const sx = x + (w / stripes) * i;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + w / stripes, y);
    ctx.lineTo(sx + w / stripes - 3, y + 20);
    ctx.arc(sx + w / stripes / 2 - 1, y + 20, w / stripes / 2, 0, Math.PI);
    ctx.lineTo(sx + 3, y + 20);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawSign(ctx, x, y, w, text, boardColour) {
  fillRounded(ctx, x, y, w, 30, 6, boardColour);
  ctx.strokeStyle = 'rgba(255,248,234,0.9)';
  ctx.lineWidth = 2;
  roundedRect(ctx, x + 3, y + 3, w - 6, 24, 4);
  ctx.stroke();
  ctx.fillStyle = '#fff8ea';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 16);
}

export function drawLantern(ctx, x, y, colour, glow) {
  if (glow) circle(ctx, x, y, 17, 'rgba(255,205,90,0.35)');
  line(ctx, x, y - 16, x, y - 8, '#17324f', 2.5);
  fillRounded(ctx, x - 8, y - 9, 16, 20, 6, colour);
  fillRounded(ctx, x - 4, y - 5, 8, 12, 4, 'rgba(255,248,210,0.9)');
  fillRounded(ctx, x - 6, y - 12, 12, 4, 2, '#17324f');
}

export function drawBoat(ctx, x, y, hullColour, sailColour, flagColour) {
  // Mast and sails first, hull over their feet.
  line(ctx, x + 42, y - 96, x + 42, y + 6, '#7a4a2b', 5);
  ctx.fillStyle = sailColour;
  ctx.beginPath();
  ctx.moveTo(x + 48, y - 94);
  ctx.quadraticCurveTo(x + 96, y - 52, x + 88, y - 8);
  ctx.lineTo(x + 48, y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.moveTo(x + 36, y - 84);
  ctx.quadraticCurveTo(x + 2, y - 48, x + 6, y - 8);
  ctx.lineTo(x + 36, y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = flagColour;
  ctx.beginPath();
  ctx.moveTo(x + 42, y - 98);
  ctx.lineTo(x + 66, y - 92);
  ctx.lineTo(x + 42, y - 85);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hullColour;
  ctx.beginPath();
  ctx.moveTo(x - 6, y);
  ctx.lineTo(x + 104, y);
  ctx.lineTo(x + 88, y + 26);
  ctx.lineTo(x + 12, y + 26);
  ctx.closePath();
  ctx.fill();
  fillRounded(ctx, x - 8, y - 6, 114, 9, 4, '#fff8ea');
  circle(ctx, x + 30, y + 13, 5, '#fff8ea');
  circle(ctx, x + 52, y + 13, 5, '#fff8ea');
  circle(ctx, x + 74, y + 13, 5, '#fff8ea');
}

export function drawBarrel(ctx, x, y, colour) {
  fillRounded(ctx, x, y, 30, 40, 7, colour);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  for (const dy of [8, 20, 32]) line(ctx, x + 2, y + dy, x + 28, y + dy, 'rgba(0,0,0,0.25)', 3);
  ellipse(ctx, x + 15, y + 3, 14, 5, 'rgba(255,255,255,0.35)');
}

export function drawCrate(ctx, x, y, size, colour) {
  fillRounded(ctx, x, y, size, size, 3, colour);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 3;
  roundedRect(ctx, x + 3, y + 3, size - 6, size - 6, 2);
  ctx.stroke();
  line(ctx, x + 3, y + 3, x + size - 3, y + size - 3, 'rgba(0,0,0,0.2)', 3);
  line(ctx, x + size - 3, y + 3, x + 3, y + size - 3, 'rgba(0,0,0,0.2)', 3);
}

export function drawCat(ctx, x, y, colour) {
  ellipse(ctx, x, y, 19, 11, colour);
  circle(ctx, x + 17, y - 9, 10, colour);
  for (const dx of [10, 23]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(x + dx - 5, y - 15);
    ctx.lineTo(x + dx, y - 25);
    ctx.lineTo(x + dx + 5, y - 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 22, y - 8, 11, Math.PI * 0.4, Math.PI * 1.5);
  ctx.stroke();
  circle(ctx, x + 20, y - 10, 1.8, '#17324f');
  line(ctx, x - 8, y + 9, x - 8, y + 15, colour, 5);
  line(ctx, x + 10, y + 9, x + 10, y + 15, colour, 5);
}

export function drawPerson(ctx, x, y, coatColour, hatColour, withHat) {
  circle(ctx, x, y - 34, 9, '#f2c49b');
  if (withHat) {
    fillRounded(ctx, x - 12, y - 43, 24, 6, 3, hatColour);
    fillRounded(ctx, x - 8, y - 54, 16, 12, 4, hatColour);
  }
  fillRounded(ctx, x - 10, y - 26, 20, 30, 7, coatColour);
  line(ctx, x - 5, y + 4, x - 7, y + 22, '#2e4a66', 6);
  line(ctx, x + 5, y + 4, x + 8, y + 22, '#2e4a66', 6);
  line(ctx, x - 10, y - 18, x - 19, y - 2, coatColour, 6);
  line(ctx, x + 10, y - 18, x + 19, y - 6, coatColour, 6);
}

export function drawTree(ctx, x, y, leafColour, withFruit) {
  fillRounded(ctx, x - 5, y - 52, 10, 52, 4, '#7a4a2b');
  for (const [dx, dy, r] of [[0, -78, 30], [-24, -58, 22], [24, -58, 22], [0, -52, 24]]) {
    circle(ctx, x + dx, y + dy, r, leafColour);
  }
  if (withFruit) {
    for (const [dx, dy] of [[-18, -70], [8, -88], [20, -56], [-4, -52], [-28, -52]]) {
      circle(ctx, x + dx, y + dy, 5, '#e94f37');
    }
  }
}

export function drawStall(ctx, x, y, awningA, awningB, goodsColour) {
  line(ctx, x + 6, y - 58, x + 6, y + 26, '#7a4a2b', 6);
  line(ctx, x + 104, y - 58, x + 104, y + 26, '#7a4a2b', 6);
  drawAwning(ctx, x - 4, y - 76, 118, awningA, awningB);
  fillRounded(ctx, x, y, 110, 30, 4, '#a9713f');
  fillRounded(ctx, x - 3, y - 8, 116, 12, 4, '#c98a4b');
  for (let i = 0; i < 6; i++) {
    circle(ctx, x + 14 + i * 17, y - 14, 8, goodsColour);
    circle(ctx, x + 22 + i * 17, y - 24, 7, goodsColour);
  }
}

export function drawBunting(ctx, x1, y1, x2, y2, sag, colours, missingIndex, flagColourOverride) {
  const flags = 9;
  ctx.strokeStyle = 'rgba(23,50,79,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  const points = [];
  for (let i = 0; i < flags; i++) {
    const t = (i + 0.5) / flags;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    points.push({ x: px, y: py + 9 });
    if (i === missingIndex) continue;
    ctx.fillStyle = (flagColourOverride && i === flagColourOverride.index)
      ? flagColourOverride.colour : colours[i % colours.length];
    ctx.beginPath();
    ctx.moveTo(px - 10, py);
    ctx.lineTo(px + 10, py);
    ctx.lineTo(px, py + 19);
    ctx.closePath();
    ctx.fill();
  }
  return points;
}

// The atlas compass rose: eight tapered points, gold on ink. It is the
// game's signature mark — header emblem, map rose, result watermark — so
// the frame reads as a nautical chart, not another lantern string.
export function drawCompassRose(ctx, x, y, r, ink = '#17324f', gold = '#e8a317') {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const long = i % 2 === 0;
    const tip = long ? r : r * 0.62;
    const spread = long ? 0.16 : 0.13;
    for (const side of [-1, 1]) {
      ctx.fillStyle = side < 0 ? ink : gold;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a + side * spread) * tip * 0.42,
        y + Math.sin(a + side * spread) * tip * 0.42);
      ctx.lineTo(x + Math.cos(a) * tip, y + Math.sin(a) * tip);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = Math.max(2, r * 0.05);
  ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, x, y, r * 0.16, gold);
  circle(ctx, x, y, r * 0.08, ink);
}

// The hero of every panel: a striped atlas-globe balloon drifting over the
// harbour, meridian lines and all, identical in both pictures. It gives
// the scene a silhouette no twin-lantern entry has.
export function drawGlobeBalloon(ctx, x, y, r, night) {
  // Ropes and basket first, envelope over their tops.
  line(ctx, x - r * 0.52, y + r * 0.78, x - 11, y + r + 26, '#7a4a2b', 2.6);
  line(ctx, x + r * 0.52, y + r * 0.78, x + 11, y + r + 26, '#7a4a2b', 2.6);
  line(ctx, x, y + r * 0.92, x, y + r + 26, '#7a4a2b', 2.2);
  fillRounded(ctx, x - 14, y + r + 24, 28, 20, 4, '#a9713f');
  fillRounded(ctx, x - 14, y + r + 24, 28, 6, 3, '#c98a4b');
  circle(ctx, x, y + r + 20, 6, night ? '#ffd968' : '#e94f37'); // lantern under the basket rig
  // Envelope: coral / cream / teal gores clipped to the globe.
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const gores = ['#e94f37', '#fff3d6', '#128091', '#fff3d6'];
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = gores[i % gores.length];
    ctx.fillRect(x - r + (i * 2 * r) / 8, y - r, (2 * r) / 8 + 1, 2 * r);
  }
  // Continents, so it reads as a globe and not a beach ball.
  ellipse(ctx, x - r * 0.38, y - r * 0.3, r * 0.3, r * 0.2, '#7fb069');
  ellipse(ctx, x + r * 0.34, y + r * 0.28, r * 0.34, r * 0.22, '#7fb069');
  ellipse(ctx, x + r * 0.42, y - r * 0.42, r * 0.2, r * 0.14, '#94c47d');
  // Meridians and parallels.
  ctx.strokeStyle = 'rgba(23,50,79,0.55)';
  ctx.lineWidth = 2.2;
  for (const k of [0.32, 0.66, 1]) {
    ctx.beginPath(); ctx.ellipse(x, y, r * k, r, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y, r, r * k, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#17324f';
  ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  // Gold orbit ring, tilted like the finale atlas globe.
  ctx.strokeStyle = '#e8a317';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.28, r * 0.4, -0.32, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();
}

export function drawStar(ctx, x, y, r, colour, strokeColour) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.46 : r;
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  if (strokeColour) {
    ctx.strokeStyle = strokeColour;
    ctx.lineWidth = Math.max(2, r * 0.09);
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}
