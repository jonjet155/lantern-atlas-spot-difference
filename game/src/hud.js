// The play-screen frame, drawn as a page from a nautical atlas: chart-paper
// grid, a compass-rose emblem, the two picture plates joined by a dotted
// voyage line, and the instruments a player actually watches — found
// counter with progress pips, combo meter, big timer dial, hint pips.

import { fillRounded, roundedRect, circle, line, drawCompassRose } from './objects.js';
import { drawScene, SCENE_W, SCENE_H } from './scene.js';
import { formatClock, accuracyOf } from './state.js';
import { isMuted } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_Y = 124;
export const PANEL_X = [24, 696];
export const INK = '#17324f';
export const CORAL = '#e94f37';
export const TEAL = '#128091';
export const CREAM = '#fdf3dc';
export const GOLD = '#e8a317';

export function text(ctx, value, x, y, size, colour, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function drawChartPaper(ctx) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Latitude / longitude grid, barely-there so the plates dominate.
  ctx.strokeStyle = 'rgba(18,128,145,0.035)';
  ctx.lineWidth = 1;
  for (let x = 80; x < VIEW_W; x += 80) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, VIEW_H); ctx.stroke();
  }
  for (let y = 80; y < VIEW_H; y += 80) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // No route line across the footer: the chart grid alone carries the
  // atlas identity, and the score/message row stays uncrossed.
}

export function drawButton(ctx, button, variant = 'light') {
  const fill = button.disabled ? '#cfd6dd' : variant === 'primary' ? CORAL : variant === 'teal' ? TEAL : '#ffffff';
  const ink = button.disabled ? '#7a8794' : variant === 'light' ? INK : '#ffffff';
  ctx.save();
  ctx.shadowColor = 'rgba(23,50,79,0.25)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  fillRounded(ctx, button.x, button.y, button.w, button.h, 14, fill);
  ctx.restore();
  ctx.strokeStyle = variant === 'light' ? 'rgba(23,50,79,0.35)' : 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  roundedRect(ctx, button.x, button.y, button.w, button.h, 14);
  ctx.stroke();
  const labelX = button.pips ? button.x + button.w / 2 - 34 : button.x + button.w / 2;
  text(ctx, button.label, labelX, button.y + button.h / 2 - (button.sub ? 10 : 0),
    button.fontSize || 24, ink, 'center');
  if (button.sub) text(ctx, button.sub, button.x + button.w / 2, button.y + button.h / 2 + 17, 15, ink, 'center', 'normal');
  if (button.pips) {
    // Remaining hints as lit lantern pips; spent ones go dark.
    for (let i = 0; i < button.pips.total; i++) {
      const px = button.x + button.w - 74 + i * 26;
      const py = button.y + button.h / 2;
      const lit = i < button.pips.left;
      circle(ctx, px, py, 10, lit ? '#ffd23f' : 'rgba(255,255,255,0.35)');
      ctx.strokeStyle = lit ? '#b97e0a' : 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.stroke();
      if (lit) circle(ctx, px, py, 3.6, '#fff8ea');
    }
  }
}

export function playButtons(run) {
  return [
    { id: 'hint', x: 24, y: 730, w: 240, h: 52, label: 'HINT (H)', disabled: run.hintsLeft <= 0, variant: 'teal', pips: { total: 3, left: run.hintsLeft } },
    { id: 'restart', x: 280, y: 730, w: 196, h: 52, label: 'RESTART (R)' },
    { id: 'map', x: 492, y: 730, w: 176, h: 52, label: 'MAP (Esc)' },
    { id: 'sound', x: 684, y: 730, w: 176, h: 52, label: isMuted() ? 'SOUND OFF' : 'SOUND ON', fontSize: 21 },
  ];
}

function markerRadius(diff) {
  // The ring is sized to the difference it celebrates: a shop-sign word
  // (about 55px wide) gets a 34px ring so every letter stays readable
  // inside it, large objects scale with their click anchor, and small
  // objects keep a tighter ring that cannot cover a neighbour.
  if (diff.feature.startsWith('sign')) return 36;
  return Math.max(26, Math.min(34, diff.r - 8));
}

function drawFoundMarker(ctx, diff, now) {
  const { x, y } = diff;
  const age = Math.min(1, (now - (diff.foundAt || 0)) / 320);
  const scale = 1 + (1 - age) * 0.55;
  const r = markerRadius(diff) * scale;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  circle(ctx, x + r * 0.72, y - r * 0.72, 11, CORAL);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72 - 5, y - r * 0.72);
  ctx.lineTo(x + r * 0.72 - 1.2, y - r * 0.72 + 4.2);
  ctx.lineTo(x + r * 0.72 + 6, y - r * 0.72 - 4.2);
  ctx.stroke();
}

function drawHintPulse(ctx, x, y, now) {
  // Dashed rings only — no centre dot, no label tag inside the picture,
  // so the hinted difference itself stays fully visible. The HINT tag
  // lives in the centre gutter (drawGutterItems).
  for (let i = 0; i < 2; i++) {
    const phase = ((now / 900) + i * 0.5) % 1;
    ctx.strokeStyle = `rgba(18,128,145,${0.95 - phase * 0.75})`;
    ctx.lineWidth = 6 - phase * 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(x, y, 18 + phase * 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

// Score / penalty / hint popups never cover a picture: they stack in the
// 112px centre gutter between the plates, level with the event that
// caused them, with a small arrow pointing at the plate it came from.
// Two short lines keep the pill inside the gutter (x 594..686, clear of
// both picture areas at x <= 584 and x >= 696).
const GUTTER_X = 640;
const GUTTER_W = 92;

function popupLines(value) {
  if (value.includes('COMBO')) {
    const [points, combo] = value.split(/\s{2,}/);
    return [points, combo];
  }
  if (value.includes('·')) return value.split('·').map((part) => part.trim());
  if (value.startsWith('HINT')) return ['HINT', value.slice(4).trim()];
  return [value];
}

function gutterPill(ctx, cy, h, colour, lines, arrow) {
  const x = GUTTER_X - GUTTER_W / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(23,50,79,0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  fillRounded(ctx, x, cy - h / 2, GUTTER_W, h, 16, colour);
  ctx.restore();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  roundedRect(ctx, x, cy - h / 2, GUTTER_W, h, 16);
  ctx.stroke();
  // Arrowhead(s) toward the plate(s) the event belongs to.
  ctx.fillStyle = colour;
  for (const dir of arrow) {
    ctx.beginPath();
    ctx.moveTo(GUTTER_X + dir * (GUTTER_W / 2 - 2), cy - 8);
    ctx.lineTo(GUTTER_X + dir * (GUTTER_W / 2 - 2), cy + 8);
    ctx.lineTo(GUTTER_X + dir * (GUTTER_W / 2 + 9), cy);
    ctx.closePath();
    ctx.fill();
  }
  if (lines.length === 1) {
    text(ctx, lines[0], GUTTER_X, cy + 1, 24, '#ffffff', 'center');
  } else {
    text(ctx, lines[0], GUTTER_X, cy - 13, 24, '#ffffff', 'center');
    text(ctx, lines[1], GUTTER_X, cy + 15, 16, '#ffffff', 'center');
  }
}

function drawGutterItems(ctx, game, now) {
  const run = game.run;
  const items = [];
  if (run.hintDiffId && now < run.hintUntil) {
    const hinted = run.diffs.find((diff) => diff.id === run.hintDiffId);
    if (hinted && !hinted.found) {
      items.push({
        want: PANEL_Y + hinted.y, h: 36, colour: TEAL,
        lines: ['HINT'], arrow: [-1, 1], alpha: 1, font: 17,
      });
    }
  }
  for (const popup of game.popups || []) {
    const age = game.paused ? 0.22 : Math.min(1, (now - popup.start) / 1400);
    if (age >= 1) continue;
    const lines = popupLines(popup.text);
    items.push({
      want: PANEL_Y + popup.y - age * 26,
      h: lines.length > 1 ? 58 : 42,
      colour: popup.colour, lines,
      arrow: [popup.panel === 0 ? -1 : 1],
      alpha: age < 0.75 ? 1 : 1 - (age - 0.75) / 0.25,
    });
  }
  if (!items.length) return;
  // Stack inside the gutter band without overlapping: sort by wanted
  // height, push apart, then pull the whole stack back into the band.
  const TOP = 168;
  const BOTTOM = 646;
  items.sort((a, b) => a.want - b.want);
  for (const item of items) item.cy = Math.max(TOP, Math.min(BOTTOM, item.want));
  for (let i = 1; i < items.length; i++) {
    const minCy = items[i - 1].cy + (items[i - 1].h + items[i].h) / 2 + 8;
    if (items[i].cy < minCy) items[i].cy = minCy;
  }
  for (let i = items.length - 1; i >= 0; i--) {
    const maxCy = i === items.length - 1
      ? BOTTOM
      : items[i + 1].cy - (items[i].h + items[i + 1].h) / 2 - 8;
    if (items[i].cy > maxCy) items[i].cy = maxCy;
  }
  for (const item of items) {
    ctx.save();
    ctx.globalAlpha = item.alpha;
    if (item.font) {
      // Single-line HINT tag at its own smaller size.
      const x = GUTTER_X - GUTTER_W / 2;
      fillRounded(ctx, x, item.cy - item.h / 2, GUTTER_W, item.h, 16, item.colour);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundedRect(ctx, x, item.cy - item.h / 2, GUTTER_W, item.h, 16);
      ctx.stroke();
      ctx.fillStyle = item.colour;
      for (const dir of item.arrow) {
        ctx.beginPath();
        ctx.moveTo(GUTTER_X + dir * (GUTTER_W / 2 - 2), item.cy - 7);
        ctx.lineTo(GUTTER_X + dir * (GUTTER_W / 2 - 2), item.cy + 7);
        ctx.lineTo(GUTTER_X + dir * (GUTTER_W / 2 + 9), item.cy);
        ctx.closePath();
        ctx.fill();
      }
      text(ctx, item.lines[0], GUTTER_X, item.cy + 1, item.font, '#ffffff', 'center');
    } else {
      gutterPill(ctx, item.cy, item.h, item.colour, item.lines, item.arrow);
    }
    ctx.restore();
  }
}

function drawPanel(ctx, game, panelIndex, now, shakeX) {
  const run = game.run;
  const x = PANEL_X[panelIndex] + shakeX;
  const y = PANEL_Y;
  ctx.save();
  ctx.shadowColor = 'rgba(23,50,79,0.28)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  fillRounded(ctx, x - 7, y - 7, SCENE_W + 14, SCENE_H + 14, 18, '#ffffff');
  ctx.restore();
  ctx.strokeStyle = 'rgba(23,50,79,0.32)';
  ctx.lineWidth = 2;
  roundedRect(ctx, x - 7, y - 7, SCENE_W + 14, SCENE_H + 14, 18);
  ctx.stroke();
  // Chart-plate corner ticks in gold, kept short and light.
  ctx.strokeStyle = 'rgba(232,163,23,0.8)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  for (const [cx, cy, dx, dy] of [
    [x - 7, y - 7, 1, 1], [x + SCENE_W + 7, y - 7, -1, 1],
    [x - 7, y + SCENE_H + 7, 1, -1], [x + SCENE_W + 7, y + SCENE_H + 7, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 10, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * 10);
    ctx.stroke();
  }
  ctx.save();
  roundedRect(ctx, x, y, SCENE_W, SCENE_H, 12);
  ctx.clip();
  ctx.translate(x, y);
  const state = panelIndex === 0 ? run.leftState : run.rightState;
  drawScene(ctx, run.level, run.scene, state, game.frozenTime ?? now);
  for (const diff of run.diffs) {
    if (diff.found) drawFoundMarker(ctx, diff, now);
  }
  if (run.hintDiffId && now < run.hintUntil) {
    const hinted = run.diffs.find((diff) => diff.id === run.hintDiffId);
    if (hinted && !hinted.found) drawHintPulse(ctx, hinted.x, hinted.y, now);
  }
  for (const mark of game.wrongMarks) {
    if (mark.panel !== panelIndex || now > mark.until) continue;
    const fade = game.paused ? 1 : Math.min(1, (mark.until - now) / 250);
    ctx.strokeStyle = `rgba(201,30,30,${fade})`;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    line(ctx, mark.x - 17, mark.y - 17, mark.x + 17, mark.y + 17, ctx.strokeStyle, 8);
    line(ctx, mark.x + 17, mark.y - 17, mark.x - 17, mark.y + 17, ctx.strokeStyle, 8);
  }
  for (const particle of game.particles) {
    if (particle.panel !== panelIndex) continue;
    circle(ctx, particle.x, particle.y, particle.r, particle.colour);
  }
  for (const ring of game.rings) {
    if (ring.panel !== panelIndex) continue;
    const phase = Math.min(1, (now - ring.start) / 550);
    ctx.strokeStyle = `rgba(233,79,55,${1 - phase})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, 32 + phase * 34, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  fillRounded(ctx, x + 12, y + 10, 88, 22, 11, 'rgba(23,50,79,0.82)');
  text(ctx, panelIndex === 0 ? 'PICTURE A' : 'PICTURE B', x + 56, y + 22, 13, '#ffffff', 'center');
}

function drawComboMeter(ctx, game, now) {
  const run = game.run;
  const active = run.combo >= 2;
  // Slim pill: the counter and title outrank the combo in the header.
  fillRounded(ctx, 494, 16, 204, 52, 26, active ? GOLD : 'rgba(23,50,79,0.14)');
  ctx.strokeStyle = active ? '#b97e0a' : 'rgba(23,50,79,0.3)';
  ctx.lineWidth = 2;
  roundedRect(ctx, 494, 16, 204, 52, 26);
  ctx.stroke();
  text(ctx, `COMBO ×${run.combo}`, 596, 36, 27, active ? INK : '#5a6f84', 'center');
  // Streak decay bar: find the next difference before it empties.
  fillRounded(ctx, 526, 53, 140, 7, 3.5, active ? 'rgba(23,50,79,0.25)' : 'rgba(23,50,79,0.12)');
  if (run.combo > 0) {
    const share = game.paused
      ? (run.comboShare ?? 0.72)
      : Math.max(0, Math.min(1, (run.comboExpiresAt - now) / 8000));
    if (share > 0) fillRounded(ctx, 526, 53, Math.max(7, 140 * share), 7, 3.5, CORAL);
  }
}

function drawTimer(ctx, game) {
  const run = game.run;
  const urgent = run.timeLeft < 30 && !run.finished;
  const ink = urgent ? '#c91e1e' : INK;
  // Clock dial with hands sweeping the level's remaining share.
  circle(ctx, 752, 97, 18, '#ffffff');
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(752, 97, 18, 0, Math.PI * 2); ctx.stroke();
  const share = Math.max(0, Math.min(1, run.timeLeft / run.level.time));
  const handA = -Math.PI / 2 + (1 - share) * Math.PI * 2;
  line(ctx, 752, 97, 752 + Math.cos(handA) * 12, 97 + Math.sin(handA) * 12, ink, 3.5);
  line(ctx, 752, 97, 752, 97 - 8, ink, 2.5);
  circle(ctx, 752, 97, 3, ink);
  text(ctx, `TIME ${formatClock(run.timeLeft)}`, 780, 98, 29, ink);
  fillRounded(ctx, 928, 87, 328, 21, 10.5, '#e3d9c4');
  if (share > 0) {
    fillRounded(ctx, 928, 87, Math.max(21, 328 * share), 21, 10.5, urgent ? '#c91e1e' : TEAL);
  }
  if (urgent) {
    fillRounded(ctx, 560, 82, 118, 32, 16, '#c91e1e');
    text(ctx, 'HURRY!', 619, 99, 20, '#ffffff', 'center');
  }
}

export function drawPlayScreen(ctx, game, now) {
  const run = game.run;
  drawChartPaper(ctx);
  // Header: small compass emblem + title left, combo centre, counter right.
  drawCompassRose(ctx, 48, 48, 30);
  text(ctx, 'LANTERN ATLAS', 94, 40, 40, INK);
  text(ctx, `Spot the Difference · Level ${run.levelIndex + 1} — ${run.level.name}`,
    96, 83, 19, TEAL, 'left', 'normal');
  // Progress pips: one per difference, ticked as they are found.
  run.diffs.forEach((diff, i) => {
    const px = 106 + i * 30;
    circle(ctx, px, 105, 10, diff.found ? CORAL : '#ffffff');
    ctx.strokeStyle = diff.found ? '#b93724' : 'rgba(23,50,79,0.4)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(px, 105, 10, 0, Math.PI * 2); ctx.stroke();
    if (diff.found) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px - 4.5, 105);
      ctx.lineTo(px - 1, 109);
      ctx.lineTo(px + 5.5, 100.5);
      ctx.stroke();
    }
  });
  drawComboMeter(ctx, game, now);
  const remaining = run.diffs.length - run.foundCount;
  // Slimmer pill, same 34px type — the counter stays the loudest readout.
  fillRounded(ctx, 738, 16, 518, 52, 26, CORAL);
  text(ctx, `FOUND ${run.foundCount} / ${run.diffs.length} · ${remaining} TO GO`,
    997, 43, 34, '#ffffff', 'center');
  drawTimer(ctx, game);
  const shakeX = game.shakeUntil > now ? Math.sin(now / 28) * 5 : 0;
  drawPanel(ctx, game, 0, now, shakeX);
  drawPanel(ctx, game, 1, now, shakeX);
  // Dotted voyage line down the gutter, small compass rose at its heart.
  ctx.strokeStyle = 'rgba(23,50,79,0.3)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.setLineDash([1, 14]);
  ctx.beginPath();
  ctx.moveTo(640, 150);
  ctx.lineTo(640, 368);
  ctx.moveTo(640, 432);
  ctx.lineTo(640, 650);
  ctx.stroke();
  ctx.setLineDash([]);
  drawCompassRose(ctx, 640, 400, 22);
  // Popups and the HINT tag ride the gutter, never the pictures.
  drawGutterItems(ctx, game, now);
  // Footer: message, controls, score.
  text(ctx, game.message || 'Click a difference in either picture.',
    24, 704, 23, INK, 'left', 'normal');
  text(ctx, `SCORE ${run.score.toLocaleString('en-US')} · ACCURACY ${accuracyOf(run)}%`,
    1256, 704, 25, INK, 'right');
  for (const button of playButtons(run)) drawButton(ctx, button, button.variant || 'light');
  text(ctx, 'H hint · R restart · Esc map · Enter next', 1256, 756, 19, '#5a6f84', 'right', 'normal');
  if (run.timeLeft < 30 && !run.finished) {
    ctx.strokeStyle = `rgba(201,30,30,${0.55 + Math.sin(now / 180) * 0.3})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, VIEW_W - 10, VIEW_H - 10);
  }
}
