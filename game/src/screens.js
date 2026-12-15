// Campaign map, level-result and time-up screens.

import { fillRounded, roundedRect, circle, line, drawStar, drawLantern, drawCompassRose } from './objects.js';
import { LEVELS, TOTAL_DIFFERENCES } from './levels.js';
import { totalStars, formatClock } from './state.js';
import { text, drawButton, drawChartPaper, INK, CORAL, TEAL, CREAM, GOLD, VIEW_W, VIEW_H } from './hud.js';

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
  // The campaign map is the atlas itself: chart paper, island contours,
  // compass roses in the corners, harbour rooftops along the shore.
  drawChartPaper(ctx);
  const wash = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  wash.addColorStop(0, 'rgba(143,208,242,0.55)');
  wash.addColorStop(0.55, 'rgba(255,227,179,0.25)');
  wash.addColorStop(1, 'rgba(46,157,184,0.55)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.strokeStyle = 'rgba(18,128,145,0.17)';
  ctx.lineWidth = 2.5;
  for (const [cx, cy] of [[340, 302], [740, 302], [540, 552], [940, 552]]) {
    for (const r of [86, 118, 150]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.5, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  drawCompassRose(ctx, 92, 96, 52);
  drawCompassRose(ctx, 1188, 96, 52);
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
      // The little voyage ship waits at the next port.
      fillRounded(ctx, node.x - 62, node.y - node.r - 70, 124, 30, 15, CORAL);
      text(ctx, 'NEXT PORT', node.x, node.y - node.r - 54, 17, '#ffffff', 'center');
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
  drawChartPaper(ctx);
  const sky = ctx.createLinearGradient(0, 0, 0, 260);
  sky.addColorStop(0, 'rgba(143,208,242,0.8)');
  sky.addColorStop(1, 'rgba(255,227,179,0.35)');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 240);
  drawCompassRose(ctx, 96, 110, 56);
  drawCompassRose(ctx, 1184, 110, 56);
  // Lantern-spark confetti frozen over the harbour water.
  const colours = ['#e94f37', '#ffd23f', '#2a9d8f', '#457b9d', '#ef476f'];
  for (let i = 0; i < 42; i++) {
    const x = 40 + ((i * 173) % 1200);
    const y = 120 + ((i * 97) % 560);
    if (x > 240 && x < 1040 && y > 80 && y < 710) continue; // keep the card clean
    circle(ctx, x, y, 4 + (i % 3) * 1.6, colours[i % colours.length]);
  }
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
  fillRounded(ctx, 250, 96, 780, 600, 28, '#ffffff');
  ctx.restore();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  roundedRect(ctx, 262, 108, 756, 576, 22);
  ctx.stroke();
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
    ['BEST COMBO', `×${run.bestCombo}`],
    ['HINTS LEFT', `${run.hintsLeft} / 3`],
  ];
  stats.forEach(([label, value], i) => {
    const x = 306 + (i % 3) * 232;
    const y = 392 + Math.floor(i / 3) * 92;
    fillRounded(ctx, x, y, 216, 78, 16, i === 4 ? '#fff0c2' : '#fff6e5');
    text(ctx, label, x + 108, y + 22, 17, '#5a6f84', 'center');
    text(ctx, value, x + 108, y + 54, 33, INK, 'center');
  });
  text(ctx, run.mistakes === 0 ? 'A flawless hunt — not one wrong click.'
    : `${run.mistakes} wrong click${run.mistakes === 1 ? '' : 's'} · ${run.hintsUsed} hint${run.hintsUsed === 1 ? '' : 's'} used`,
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
