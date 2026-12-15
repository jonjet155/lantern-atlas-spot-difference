// Lantern Atlas — a spot-the-difference campaign around a bright harbour
// town. This module owns the game state and the frame loop; drawing lives in
// hud.js / screens.js / scene.js, rules in state.js / differences.js.

import { LEVELS, TOTAL_DIFFERENCES } from './levels.js';
import { loadProgress, startLevel, completeLevel } from './state.js';
import { findDifferenceAt, isAlreadyFound } from './differences.js';
import { drawPlayScreen, playButtons } from './hud.js';
import { drawCampaignMap, drawLevelResult, drawLevelFailed, mapNodePositions, resultButtons, failButtons } from './screens.js';
import { stagePoint, panelAt, buttonAt, nodeAt, keyAction } from './input.js';
import { playFound, playWrong, playHint, playClick, playWin, playFail, toggleMuted } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
document.getElementById('fallback').remove();

const game = {
  screen: 'play',
  progress: loadProgress(),
  run: null,
  result: null,
  resultAt: 0,
  message: '',
  particles: [],
  rings: [],
  wrongMarks: [],
  popups: [],
  shakeUntil: 0,
  paused: false,
  frozenTime: null,
  beginLevel(index) {
    this.run = startLevel(index);
    this.result = null;
    this.particles = [];
    this.rings = [];
    this.wrongMarks = [];
    this.popups = [];
    this.message = `Level ${index + 1}: find ${this.run.diffs.length} differences. Click either picture.`;
    this.screen = 'play';
  },
};

function burst(panel, x, y, now) {
  const colours = ['#e94f37', '#ffd23f', '#2a9d8f', '#457b9d', '#ef476f'];
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 1.6 + Math.random() * 2.6;
    game.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.2,
      r: 3 + Math.random() * 3.5, colour: colours[i % colours.length], life: 1,
    });
  }
  game.rings.push({ panel, x, y, start: now });
}

function findDifference(diff, panel, now) {
  const run = game.run;
  diff.found = true;
  diff.foundAt = now;
  run.foundCount += 1;
  // Combo: chained finds inside eight seconds stack +10 each (to +50);
  // the meter in the header drains, and a wrong click breaks the streak.
  run.combo = now <= run.comboExpiresAt ? run.combo + 1 : 1;
  run.comboExpiresAt = now + 8000;
  run.bestCombo = Math.max(run.bestCombo, run.combo);
  const points = 100 + Math.min(run.combo - 1, 5) * 10;
  run.score += points;
  game.popups.push({
    panel, x: diff.x, y: Math.max(46, diff.y - 52),
    text: run.combo >= 2 ? `+${points}  COMBO ×${run.combo}` : `+${points}`,
    colour: '#e94f37', start: now,
  });
  if (run.hintDiffId === diff.id) run.hintDiffId = null;
  game.message = `Found it — ${diff.label.charAt(0).toLowerCase()}${diff.label.slice(1)}!  +${points}`;
  burst(panel, diff.x, diff.y, now);
  burst(1 - panel, diff.x, diff.y, now);
  playFound(run.combo);
  if (run.foundCount >= run.diffs.length) {
    run.finished = true;
    game.result = completeLevel(game.progress, run);
    game.resultAt = now + 650;
    window.setTimeout(() => {
      if (game.run === run && run.finished) {
        game.screen = 'result';
        playWin();
      }
    }, 650);
  }
}

function clickScene(panel, sceneX, sceneY, now = performance.now()) {
  const run = game.run;
  if (!run || run.finished || run.failed || game.screen !== 'play') return 'ignored';
  const diff = findDifferenceAt(run.diffs, sceneX, sceneY);
  if (diff) {
    run.clicks += 1;
    findDifference(diff, panel, now);
    return 'found';
  }
  if (isAlreadyFound(run.diffs, sceneX, sceneY)) {
    game.message = 'That one is already circled — keep hunting.';
    return 'already';
  }
  run.clicks += 1;
  run.mistakes += 1;
  const lostCombo = run.combo >= 2;
  run.combo = 0;
  run.comboExpiresAt = 0;
  run.score = Math.max(0, run.score - 25);
  run.timeLeft = Math.max(0, run.timeLeft - 5);
  game.wrongMarks.push({ panel, x: sceneX, y: sceneY, until: now + 900 });
  game.popups.push({
    panel, x: sceneX, y: Math.max(46, sceneY - 44),
    text: '−25 · −5s', colour: '#c91e1e', start: now,
  });
  game.shakeUntil = now + 260;
  game.message = lostCombo
    ? 'Not a difference — −25 points, −5 seconds, combo lost!'
    : 'Not a difference — minus 25 points and 5 seconds.';
  playWrong();
  return 'wrong';
}

function useHint(now = performance.now()) {
  const run = game.run;
  if (!run || run.finished || run.failed || game.screen !== 'play') return false;
  if (run.hintsLeft <= 0) {
    game.message = 'No hints left on this level.';
    return false;
  }
  const hidden = run.diffs.filter((diff) => !diff.found);
  if (hidden.length === 0) return false;
  const target = hidden[Math.floor(Math.random() * hidden.length)];
  run.hintsLeft -= 1;
  run.hintsUsed += 1;
  run.score = Math.max(0, run.score - 50);
  run.hintDiffId = target.id;
  run.hintUntil = now + 2600;
  game.popups.push({
    panel: 0, x: target.x, y: Math.max(46, target.y - 96),
    text: 'HINT −50', colour: '#128091', start: now,
  });
  game.message = 'Hint: follow the pulsing ring.  −50 points';
  playHint();
  return true;
}

function handleAction(action) {
  const now = performance.now();
  if (action === 'sound') {
    toggleMuted();
    return;
  }
  if (game.screen === 'play') {
    if (action === 'hint') useHint(now);
    else if (action === 'restart') { game.beginLevel(game.run.levelIndex); playClick(); }
    else if (action === 'map-toggle' || action === 'map') { game.screen = 'map'; playClick(); }
    else if (action === 'confirm' && game.run.finished) game.screen = 'result';
  } else if (game.screen === 'map') {
    if (action === 'map-toggle') { game.screen = 'play'; playClick(); }
    else if (action.startsWith('level-')) {
      const index = Number(action.slice(6)) - 1;
      if (index < game.progress.unlocked) { game.beginLevel(index); playClick(); }
    }
  } else if (game.screen === 'result') {
    if (action === 'next' || action === 'confirm') {
      const next = game.run.levelIndex + 1;
      if (next < LEVELS.length) game.beginLevel(next);
      else game.screen = 'map';
      playClick();
    } else if (action === 'replay' || action === 'restart') { game.beginLevel(game.run.levelIndex); playClick(); }
    else if (action === 'map' || action === 'map-toggle') { game.screen = 'map'; playClick(); }
  } else if (game.screen === 'fail') {
    if (action === 'replay' || action === 'restart' || action === 'confirm') {
      game.beginLevel(game.run.levelIndex); playClick();
    } else if (action === 'map' || action === 'map-toggle') { game.screen = 'map'; playClick(); }
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const point = stagePoint(canvas, event);
  const now = performance.now();
  if (game.screen === 'play') {
    const button = buttonAt(playButtons(game.run), point);
    if (button) { handleAction(button.id); return; }
    const hit = panelAt(point);
    if (hit) clickScene(hit.panel, hit.sceneX, hit.sceneY, now);
  } else if (game.screen === 'map') {
    const node = nodeAt(mapNodePositions(), point);
    if (node && node.index < game.progress.unlocked) {
      game.beginLevel(node.index);
      playClick();
    }
  } else if (game.screen === 'result') {
    const button = buttonAt(resultButtons(game.run), point);
    if (button) handleAction(button.id);
  } else if (game.screen === 'fail') {
    const button = buttonAt(failButtons(), point);
    if (button) handleAction(button.id);
  }
});

window.addEventListener('keydown', (event) => {
  const action = keyAction(event);
  if (action) {
    event.preventDefault();
    handleAction(action);
  }
});

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const run = game.run;
  if (!game.paused && game.screen === 'play' && run && !run.finished && !run.failed) {
    run.timeLeft -= dt;
    run.timeUsed += dt;
    if (run.timeLeft <= 0) {
      run.timeLeft = 0;
      run.failed = true;
      game.screen = 'fail';
      playFail();
    }
  }
  if (!game.paused) {
    for (const particle of game.particles) {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.09;
      particle.life -= dt * 1.6;
    }
    game.particles = game.particles.filter((particle) => particle.life > 0);
    game.rings = game.rings.filter((ring) => now - ring.start < 600);
    game.wrongMarks = game.wrongMarks.filter((mark) => now < mark.until);
    game.popups = game.popups.filter((popup) => now - popup.start < 1400);
    if (run && run.combo > 0 && now > run.comboExpiresAt) run.combo = 0;
  }
  if (game.screen === 'map') drawCampaignMap(ctx, game, now);
  else if (game.screen === 'result') drawLevelResult(ctx, game, now);
  else if (game.screen === 'fail') drawLevelFailed(ctx, game);
  else drawPlayScreen(ctx, game, now);
  requestAnimationFrame(frame);
}

// Boot: resume at the furthest unlocked level, or stage a screenshot state.
const params = new URLSearchParams(window.location.search);
game.beginLevel(Math.min(game.progress.unlocked - 1, LEVELS.length - 1));
const shot = params.get('shot');
if (shot) applyShot(game, shot, performance.now());
requestAnimationFrame(frame);

// A small handle for automated checks: state, scripted clicks, campaign size.
window.__game = {
  game, clickScene, useHint, handleAction,
  levels: LEVELS.length, totalDifferences: TOTAL_DIFFERENCES,
};

if (params.get('selftest')) {
  const checks = [];
  const expect = (name, ok) => checks.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  expect('12 levels', LEVELS.length === 12);
  expect('72 differences', TOTAL_DIFFERENCES === 72);
  expect('level counts 7,5,5,6,6,6,6,6,6,6,6,7',
    LEVELS.map((level) => level.diffs.length).join(',') === '7,5,5,6,6,6,6,6,6,6,6,7');
  game.paused = true;
  for (let i = 0; i < LEVELS.length; i++) {
    game.beginLevel(i);
    const inside = game.run.diffs.every((diff) => diff.x > 0 && diff.x < 560 && diff.y > 0 && diff.y < 548);
    expect(`level ${i + 1} anchors inside panel`, inside);
  }
  game.beginLevel(0);
  const first = game.run.diffs[0];
  expect('click on difference finds it', clickScene(1, first.x, first.y) === 'found');
  expect('counter advanced', game.run.foundCount === 1);
  expect('re-click is not a mistake', clickScene(0, first.x, first.y) === 'already' && game.run.mistakes === 0);
  const before = game.run.timeLeft;
  expect('wrong click penalised', clickScene(0, 280, 520) === 'wrong'
    && game.run.mistakes === 1 && game.run.timeLeft <= before - 5);
  expect('wrong click breaks combo and pops penalty',
    game.run.combo === 0 && game.popups.some((popup) => popup.text.includes('−25')));
  expect('hint consumes one of three', useHint() && game.run.hintsLeft === 2);
  for (const diff of [...game.run.diffs]) {
    if (!diff.found) clickScene(0, diff.x, diff.y);
  }
  expect('level completes', game.run.finished && game.run.foundCount === 7);
  expect('combo chained to best streak', game.run.bestCombo >= 6 && game.run.combo >= 6);
  const out = document.createElement('pre');
  out.id = 'selftest';
  out.textContent = checks.join('\n');
  document.body.appendChild(out);
}
