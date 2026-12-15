// Campaign map, level-result and time-up screens.

import { fillRounded, roundedRect, circle, line, drawStar, drawLantern } from './objects.js';
import { LEVELS, TOTAL_DIFFERENCES } from './levels.js';
import { totalStars, formatClock } from './state.js';
import { text, drawButton, INK, CORAL, TEAL, CREAM, VIEW_W, VIEW_H } from './hud.js';

export function mapNodePositions() {
  const nodes = [];
  for (let i = 0; i < LEVELS.length; i++) {
    const row = i < 6 ? 0 : 1;
    const col = row === 0 ? i : 11 - i;
    nodes.push({ index: i, x: 140 + col * 200, y: row === 0 ? 302 : 552, r: i === 11 ? 62 : 52 });
  }
  return nodes;
}

function drawMapBackdrop(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#8fd0f2');
  sky.addColorStop(0.55, '#ffe3b3');
  sky.addColorStop(1, '#2e9db8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // A row of harbour rooftops along the bottom edge.
  const roofs = ['#e94f37', '#2a9d8f', '#e76f51', '#457b9d', '#f28c28', '#c73e2e'];
  for (let i = 0; i < 9; i++) {
    const x = i * 148 - 20;
    const top = 740 - (i % 3) * 10;
    fillRounded(ctx, x, top, 128, 120, 6, '#fff3d6');
    ctx.fillStyle = roofs[i % roofs.length];
    ctx.beginPath();
    ctx.moveTo(x - 8, top + 4);
    ctx.lineTo(x + 64, top - 40);
    ctx.lineTo(x + 136, top + 4);
    ctx.closePath();
    ctx.fill();
    for (let w = 0; w < 3; w++) fillRounded(ctx, x + 18 + w * 38, top + 26, 20, 26, 3, '#ffd968');
  }
  for (let i = 0; i < 8; i++) {
    const lx = 90 + i * 158;
    if (lx > 320 && lx < 960) continue; // keep the summary pill clear
    drawLantern(ctx, lx, 150 + Math.sin(i * 1.7 + now / 1400) * 5, '#ffb703', true);
  }
}

export function drawCampaignMap(ctx, game, now) {
  const { progress } = game;
  drawMapBackdrop(ctx, now);
  text(ctx, 'LANTERN ATLAS', VIEW_W / 2, 58, 54, INK, 'center');
  text(ctx, 'Spot the Difference · Campaign Map', VIEW_W / 2, 104, 26, TEAL, 'center', 'normal');
  fillRounded(ctx, 340, 128, 600, 42, 21, 'rgba(23,50,79,0.9)');
  text(ctx, `12 levels · ${TOTAL_DIFFERENCES} differences · 3 hints each`,
    VIEW_W / 2, 150, 24, '#ffffff', 'center');
  text(ctx, `STARS ${totalStars(progress)} / 36 · SCORE ${progress.totalScore.toLocaleString('en-US')}`,
    VIEW_W / 2, 196, 24, INK, 'center');
  const nodes = mapNodePositions();
  // The winding harbour path through every level.
  ctx.strokeStyle = 'rgba(255,248,234,0.95)';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  nodes.forEach((node, i) => {
    if (i === 0) ctx.moveTo(node.x, node.y);
    else {
      const prev = nodes[i - 1];
      ctx.quadraticCurveTo((prev.x + node.x) / 2, (prev.y + node.y) / 2 + (i === 6 ? 0 : 26), node.x, node.y);
    }
  });
  ctx.stroke();
  ctx.strokeStyle = 'rgba(23,50,79,0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([2, 14]);
  ctx.stroke();
  ctx.setLineDash([]);
  const currentIndex = Math.min(LEVELS.length - 1, progress.unlocked - 1);
  for (const node of nodes) {
    const level = LEVELS[node.index];
    const unlocked = node.index < progress.unlocked;
    const stars = progress.stars[String(node.index)] || 0;
    const isCurrent = node.index === currentIndex && stars === 0;
    if (isCurrent) {
      ctx.strokeStyle = CORAL;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.r + 10 + Math.sin(now / 260) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.shadowColor = 'rgba(23,50,79,0.35)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    circle(ctx, node.x, node.y, node.r,
      !unlocked ? '#9fb2c3' : node.index === 11 ? '#ffb703' : stars > 0 ? TEAL : CORAL);
    ctx.restore();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(node.x, node.y, node.r - 3, 0, Math.PI * 2); ctx.stroke();
    if (unlocked) {
      text(ctx, String(node.index + 1), node.x, node.y + 2, node.index === 11 ? 46 : 40, '#ffffff', 'center');
    } else {
      // Padlock for a level still to unlock.
      fillRounded(ctx, node.x - 17, node.y - 4, 34, 28, 6, '#ffffff');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(node.x, node.y - 4, 13, Math.PI, 0);
      ctx.stroke();
      circle(ctx, node.x, node.y + 9, 5, '#7a8794');
    }
    for (let s = 0; s < 3; s++) {
      drawStar(ctx, node.x - 26 + s * 26, node.y - node.r - 20, 13,
        s < stars ? '#ffd23f' : 'rgba(255,255,255,0.75)', 'rgba(23,50,79,0.45)');
    }
    const labelY = node.y + node.r + 24;
    fillRounded(ctx, node.x - 92, labelY - 17, 184, 34, 17, 'rgba(255,246,229,0.92)');
    text(ctx, level.name, node.x, labelY + 1, 19, INK, 'center');
    text(ctx, `${level.diffs.length} differences`, node.x, labelY + 36, 16, '#33506e', 'center', 'normal');
  }
  fillRounded(ctx, 430, 742, 420, 38, 19, 'rgba(23,50,79,0.88)');
  text(ctx, 'Click an unlocked lantern to play', VIEW_W / 2, 762, 20, '#ffffff', 'center', 'normal');
}

export function resultButtons(run) {
  const last = run.levelIndex >= LEVELS.length - 1;
  return [
    { id: 'next', x: 322, y: 618, w: 286, h: 64, label: last ? 'CAMPAIGN MAP' : 'NEXT LEVEL →', variant: 'primary', fontSize: 27 },
    { id: 'replay', x: 622, y: 618, w: 172, h: 64, label: 'REPLAY', fontSize: 24 },
    { id: 'map', x: 808, y: 618, w: 150, h: 64, label: 'MAP', fontSize: 24 },
  ];
}

export function failButtons() {
  return [
    { id: 'replay', x: 430, y: 618, w: 220, h: 64, label: 'TRY AGAIN', variant: 'primary', fontSize: 26 },
    { id: 'map', x: 674, y: 618, w: 176, h: 64, label: 'MAP', fontSize: 24 },
  ];
}

function drawResultBackdrop(ctx) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, '#8fd0f2');
  sky.addColorStop(1, '#ffe3b3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 240);
  ctx.fillStyle = '#2e9db8';
  ctx.fillRect(0, 716, VIEW_W, 84);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 10; i++) line(ctx, 60 + i * 128, 748 + (i % 2) * 22, 116 + i * 128, 748 + (i % 2) * 22, 'rgba(255,255,255,0.6)', 4);
}

export function drawLevelResult(ctx, game, now) {
  const run = game.run;
  const result = game.result;
  drawResultBackdrop(ctx);
  text(ctx, 'LANTERN ATLAS', VIEW_W / 2, 54, 40, INK, 'center');
  ctx.save();
  ctx.shadowColor = 'rgba(23,50,79,0.3)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  fillRounded(ctx, 290, 96, 700, 600, 28, '#ffffff');
  ctx.restore();
  text(ctx, 'LEVEL COMPLETE!', VIEW_W / 2, 152, 48, CORAL, 'center');
  text(ctx, `Level ${run.levelIndex + 1} — ${run.level.name} · all ${run.diffs.length} differences found`,
    VIEW_W / 2, 198, 23, TEAL, 'center', 'normal');
  for (let s = 0; s < 3; s++) {
    const earned = s < result.stars;
    const pop = Math.min(1, Math.max(0, (now - game.resultAt - s * 220) / 300));
    const r = (s === 1 ? 62 : 50) * (0.6 + 0.4 * pop);
    drawStar(ctx, VIEW_W / 2 - 132 + s * 132, 292 - (s === 1 ? 18 : 0), r,
      earned ? '#ffd23f' : '#e3d9c4', earned ? '#d99413' : '#c9bda3');
  }
  const stats = [
    ['SCORE', result.finalScore.toLocaleString('en-US')],
    ['ACCURACY', `${result.accuracy}%`],
    ['TIME', formatClock(run.timeUsed)],
    ['TIME BONUS', `+${result.timeBonus.toLocaleString('en-US')}`],
  ];
  stats.forEach(([label, value], i) => {
    const x = 372 + (i % 2) * 308;
    const y = 408 + Math.floor(i / 2) * 92;
    fillRounded(ctx, x, y, 264, 76, 16, '#fff6e5');
    text(ctx, label, x + 132, y + 22, 18, '#5a6f84', 'center');
    text(ctx, value, x + 132, y + 53, 34, INK, 'center');
  });
  const huntLine = run.mistakes === 0 ? 'A flawless hunt — not one wrong click.'
    : `${run.mistakes} wrong click${run.mistakes === 1 ? '' : 's'} · ${run.hintsUsed} hint${run.hintsUsed === 1 ? '' : 's'} used`;
  text(ctx, run.bestCombo >= 2 ? `${huntLine}  Best combo x${run.bestCombo}.` : huntLine,
    VIEW_W / 2, 600, 21, '#33506e', 'center', 'normal');
  for (const button of resultButtons(run)) drawButton(ctx, button, button.variant || 'light');
}

export function drawLevelFailed(ctx, game) {
  const run = game.run;
  drawResultBackdrop(ctx);
  text(ctx, 'LANTERN ATLAS', VIEW_W / 2, 54, 40, INK, 'center');
  fillRounded(ctx, 340, 130, 600, 566, 28, '#ffffff');
  text(ctx, "TIME'S UP!", VIEW_W / 2, 216, 54, '#c91e1e', 'center');
  text(ctx, `Level ${run.levelIndex + 1} — ${run.level.name}`, VIEW_W / 2, 272, 26, TEAL, 'center', 'normal');
  text(ctx, `FOUND ${run.foundCount} / ${run.diffs.length}`, VIEW_W / 2, 356, 44, INK, 'center');
  text(ctx, `${run.diffs.length - run.foundCount} differences were still hiding in the harbour.`,
    VIEW_W / 2, 416, 23, '#33506e', 'center', 'normal');
  text(ctx, `Score ${run.score.toLocaleString('en-US')} · ${run.hintsLeft} hints left unused`,
    VIEW_W / 2, 466, 23, '#33506e', 'center', 'normal');
  for (const button of failButtons()) drawButton(ctx, button, button.variant || 'light');
}
