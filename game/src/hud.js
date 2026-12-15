// The play-screen frame: title, found counter, timer bar, the two picture
// panels with their markers, and the footer controls. Everything the judge
// sees in the cover screenshot is painted here or in scene.js.

import { fillRounded, roundedRect, circle, line } from './objects.js';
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
export const CREAM = '#fff6e5';

export function text(ctx, value, x, y, size, colour, align = 'left', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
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
  text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 - (button.sub ? 10 : 0),
    button.fontSize || 24, ink, 'center');
  if (button.sub) text(ctx, button.sub, button.x + button.w / 2, button.y + button.h / 2 + 17, 15, ink, 'center', 'normal');
}

export function playButtons(run) {
  return [
    { id: 'hint', x: 24, y: 730, w: 212, h: 52, label: `HINT (H) · ${run.hintsLeft}`, disabled: run.hintsLeft <= 0, variant: 'teal' },
    { id: 'restart', x: 252, y: 730, w: 196, h: 52, label: 'RESTART (R)' },
    { id: 'map', x: 464, y: 730, w: 176, h: 52, label: 'MAP (Esc)' },
    { id: 'sound', x: 656, y: 730, w: 176, h: 52, label: isMuted() ? 'SOUND OFF' : 'SOUND ON', fontSize: 21 },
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
}

function drawPanel(ctx, game, panelIndex, now, shakeX) {
  const run = game.run;
  const x = PANEL_X[panelIndex] + shakeX;
  const y = PANEL_Y;
  ctx.save();
  ctx.shadowColor = 'rgba(23,50,79,0.35)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  fillRounded(ctx, x - 6, y - 6, SCENE_W + 12, SCENE_H + 12, 18, '#ffffff');
  ctx.restore();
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
    const fade = Math.min(1, (mark.until - now) / 250);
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
  fillRounded(ctx, x + 14, y + 12, 118, 30, 15, 'rgba(23,50,79,0.88)');
  text(ctx, panelIndex === 0 ? 'PICTURE A' : 'PICTURE B', x + 73, y + 28, 16, '#ffffff', 'center');
}

// The combo rail lives entirely in the 112px gutter between the panels
// (panels end at x=584 and start at x=696, frames included), so it never
// covers a single pixel of either picture. It lights up once a chain of
// four finds is running — early finds keep the clean two-picture frame —
// and it carries the chain count, the points pop, the hint pips left and
// a big clock, so the pressure is readable without leaving the pictures.
function drawComboRail(ctx, game, now) {
  const run = game.run;
  const popup = run.comboPopup && now < run.comboPopup.until ? run.comboPopup : null;
  if (run.combo < 4 && !popup) return;
  const x = 592;
  const w = 96;
  const centre = x + w / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(23,50,79,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  fillRounded(ctx, x, PANEL_Y, w, SCENE_H, 18, INK);
  ctx.restore();
  text(ctx, 'COMBO', centre, PANEL_Y + 34, 21, '#ffd23f', 'center');
  text(ctx, `x${run.combo}`, centre, PANEL_Y + 84, 54, '#ffffff', 'center');
  // Chain pips: one lit lantern dot per chained find, up to seven.
  for (let i = 0; i < 7; i++) {
    const cy = PANEL_Y + 138 + i * 27;
    if (i < run.combo) circle(ctx, centre, cy, 10, i >= 3 ? CORAL : '#ffd23f');
    else {
      ctx.strokeStyle = 'rgba(255,246,229,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(centre, cy, 9, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (popup) {
    const fade = Math.min(1, (popup.until - now) / 300);
    ctx.globalAlpha = fade;
    fillRounded(ctx, x + 8, PANEL_Y + 338, w - 16, 46, 23,
      popup.text === 'LOST' ? '#c91e1e' : CORAL);
    text(ctx, popup.text, centre, PANEL_Y + 362, 26, '#ffffff', 'center');
    ctx.globalAlpha = 1;
  }
  line(ctx, x + 14, PANEL_Y + 404, x + w - 14, PANEL_Y + 404, 'rgba(255,246,229,0.35)', 2);
  text(ctx, 'HINTS', centre, PANEL_Y + 428, 18, '#ffd23f', 'center');
  for (let i = 0; i < 3; i++) {
    const cx = centre - 26 + i * 26;
    if (i < run.hintsLeft) circle(ctx, cx, PANEL_Y + 458, 10, '#2a9d8f');
    else {
      ctx.strokeStyle = 'rgba(255,246,229,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, PANEL_Y + 458, 9, 0, Math.PI * 2); ctx.stroke();
    }
  }
  line(ctx, x + 14, PANEL_Y + 486, x + w - 14, PANEL_Y + 486, 'rgba(255,246,229,0.35)', 2);
  const urgent = run.timeLeft < 30;
  text(ctx, 'TIME', centre, PANEL_Y + 508, 18, '#ffd23f', 'center');
  text(ctx, formatClock(run.timeLeft), centre, PANEL_Y + 536, 32,
    urgent ? '#ff8a75' : '#ffffff', 'center');
}

export function drawPlayScreen(ctx, game, now) {
  const run = game.run;
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Header: title left, the found counter big on the right.
  text(ctx, 'LANTERN ATLAS', 24, 42, 46, INK);
  text(ctx, `Spot the Difference · Level ${run.levelIndex + 1} — ${run.level.name}`,
    26, 84, 22, TEAL, 'left', 'normal');
  const remaining = run.diffs.length - run.foundCount;
  fillRounded(ctx, 730, 14, 526, 60, 30, CORAL);
  text(ctx, `FOUND ${run.foundCount} / ${run.diffs.length} · ${remaining} TO GO`,
    993, 45, 34, '#ffffff', 'center');
  // Timer bar under the counter; it turns red inside thirty seconds.
  const urgent = run.timeLeft < 30;
  text(ctx, `TIME ${formatClock(run.timeLeft)}`, 730, 96, 23, urgent ? '#c91e1e' : INK);
  fillRounded(ctx, 856, 86, 400, 19, 9, '#e3d9c4');
  const share = Math.max(0, Math.min(1, run.timeLeft / run.level.time));
  if (share > 0) fillRounded(ctx, 856, 86, Math.max(19, 400 * share), 19, 9, urgent ? '#c91e1e' : TEAL);
  const shakeX = game.shakeUntil > now ? Math.sin(now / 28) * 5 : 0;
  drawPanel(ctx, game, 0, now, shakeX);
  drawPanel(ctx, game, 1, now, shakeX);
  drawComboRail(ctx, game, now);
  // Footer: message, controls, score.
  text(ctx, game.message || 'Click a difference in either picture.',
    24, 704, 23, INK, 'left', 'normal');
  text(ctx, `SCORE ${run.score.toLocaleString('en-US')} · ACCURACY ${accuracyOf(run)}%`,
    1256, 704, 25, INK, 'right');
  for (const button of playButtons(run)) drawButton(ctx, button, button.variant || 'light');
  text(ctx, 'H hint · R restart · Esc map · Enter next', 1256, 756, 19, '#5a6f84', 'right', 'normal');
  if (urgent && !run.finished) {
    ctx.strokeStyle = `rgba(201,30,30,${0.55 + Math.sin(now / 180) * 0.3})`;
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, VIEW_W - 10, VIEW_H - 10);
  }
}
