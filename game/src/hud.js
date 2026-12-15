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
  // Latitude / longitude grid, faint enough to stay bright and clean.
  ctx.strokeStyle = 'rgba(18,128,145,0.10)';
  ctx.lineWidth = 1.5;
  for (let x = 64; x < VIEW_W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, VIEW_H); ctx.stroke();
  }
  for (let y = 64; y < VIEW_H; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // A dotted voyage route wandering behind the plates.
  ctx.strokeStyle = 'rgba(233,79,55,0.35)';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.setLineDash([1, 13]);
  ctx.beginPath();
  ctx.moveTo(-10, 700);
  ctx.quadraticCurveTo(320, 640, 640, 706);
  ctx.quadraticCurveTo(960, 766, 1290, 690);
  ctx.stroke();
  ctx.setLineDash([]);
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
  if (diff.feature.startsWith('sign')) return 34;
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
  for (let i = 0; i < 2; i++) {
    const phase = ((now / 900) + i * 0.5) % 1;
    ctx.strokeStyle = `rgba(18,128,145,${0.95 - phase * 0.75})`;
    ctx.lineWidth = 6 - phase * 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(x, y, 20 + phase * 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  circle(ctx, x, y, 6, TEAL);
  // A labelled tag so the pulsing ring reads as the hint it is.
  fillRounded(ctx, x - 34, y - 74, 68, 28, 14, TEAL);
  text(ctx, 'HINT', x, y - 59, 17, '#ffffff', 'center');
}

function drawPopup(ctx, popup, now, paused) {
  const age = paused ? 0.22 : Math.min(1, (now - popup.start) / 1400);
  if (age >= 1) return;
  const y = popup.y - age * 44;
  ctx.save();
  ctx.globalAlpha = age < 0.75 ? 1 : 1 - (age - 0.75) / 0.25;
  ctx.font = 'bold 25px Georgia, serif';
  const w = ctx.measureText(popup.text).width + 30;
  fillRounded(ctx, popup.x - w / 2, y - 19, w, 38, 19, popup.colour);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  roundedRect(ctx, popup.x - w / 2, y - 19, w, 38, 19);
  ctx.stroke();
  text(ctx, popup.text, popup.x, y + 1, 25, '#ffffff', 'center');
  ctx.restore();
}

function drawPanel(ctx, game, panelIndex, now, shakeX) {
  const run = game.run;
  const x = PANEL_X[panelIndex] + shakeX;
  const y = PANEL_Y;
  ctx.save();
  ctx.shadowColor = 'rgba(23,50,79,0.35)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  fillRounded(ctx, x - 7, y - 7, SCENE_W + 14, SCENE_H + 14, 18, '#ffffff');
  ctx.restore();
  ctx.strokeStyle = 'rgba(23,50,79,0.45)';
  ctx.lineWidth = 2.5;
  roundedRect(ctx, x - 7, y - 7, SCENE_W + 14, SCENE_H + 14, 18);
  ctx.stroke();
  // Chart-plate corner ticks in gold.
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [cx, cy, dx, dy] of [
    [x - 7, y - 7, 1, 1], [x + SCENE_W + 7, y - 7, -1, 1],
    [x - 7, y + SCENE_H + 7, 1, -1], [x + SCENE_W + 7, y + SCENE_H + 7, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 26, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * 26);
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
  for (const popup of game.popups || []) {
    if (popup.panel !== panelIndex) continue;
    drawPopup(ctx, popup, now, game.paused);
  }
  ctx.restore();
  fillRounded(ctx, x + 14, y + 12, 118, 30, 15, 'rgba(23,50,79,0.88)');
  text(ctx, panelIndex === 0 ? 'PICTURE A' : 'PICTURE B', x + 73, y + 28, 16, '#ffffff', 'center');
}

function drawComboMeter(ctx, game, now) {
  const run = game.run;
  const active = run.combo >= 2;
  fillRounded(ctx, 480, 14, 232, 60, 30, active ? GOLD : 'rgba(23,50,79,0.14)');
  ctx.strokeStyle = active ? '#b97e0a' : 'rgba(23,50,79,0.3)';
  ctx.lineWidth = 2.5;
  roundedRect(ctx, 480, 14, 232, 60, 30);
  ctx.stroke();
  text(ctx, `COMBO ×${run.combo}`, 596, 38, 30, active ? INK : '#5a6f84', 'center');
  // Streak decay bar: find the next difference before it empties.
  fillRounded(ctx, 514, 58, 164, 9, 4.5, active ? 'rgba(23,50,79,0.25)' : 'rgba(23,50,79,0.12)');
  if (run.combo > 0) {
    const share = game.paused
      ? (run.comboShare ?? 0.72)
      : Math.max(0, Math.min(1, (run.comboExpiresAt - now) / 8000));
    if (share > 0) fillRounded(ctx, 514, 58, Math.max(9, 164 * share), 9, 4.5, CORAL);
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
  // Header: compass emblem + title left, combo centre, counter right.
  drawCompassRose(ctx, 54, 50, 38);
  text(ctx, 'LANTERN ATLAS', 104, 40, 40, INK);
  text(ctx, `Spot the Difference · Level ${run.levelIndex + 1} — ${run.level.name}`,
    106, 80, 21, TEAL, 'left', 'normal');
  // Progress pips: one per difference, ticked as they are found.
  run.diffs.forEach((diff, i) => {
    const px = 116 + i * 30;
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
  fillRounded(ctx, 730, 14, 526, 60, 30, CORAL);
  text(ctx, `FOUND ${run.foundCount} / ${run.diffs.length} · ${remaining} TO GO`,
    993, 45, 34, '#ffffff', 'center');
  drawTimer(ctx, game);
  const shakeX = game.shakeUntil > now ? Math.sin(now / 28) * 5 : 0;
  drawPanel(ctx, game, 0, now, shakeX);
  drawPanel(ctx, game, 1, now, shakeX);
  // Dotted voyage line down the gutter, compass rose at its heart.
  ctx.strokeStyle = 'rgba(23,50,79,0.45)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.setLineDash([1, 12]);
  ctx.beginPath();
  ctx.moveTo(640, 150);
  ctx.lineTo(640, 356);
  ctx.moveTo(640, 444);
  ctx.lineTo(640, 650);
  ctx.stroke();
  ctx.setLineDash([]);
  drawCompassRose(ctx, 640, 400, 40);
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
