// Staged screenshot states (?shot=cover|map|hard|result). Each one sets up
// the real game state — found markers, counters, timers and stars are the
// game's own, frozen mid-play so a headless browser can photograph them.

function markFound(game, diff, now) {
  diff.found = true;
  diff.foundAt = now - 1200;
  game.run.foundCount += 1;
}

function scatterParticles(game, diff) {
  const colours = ['#e94f37', '#ffd23f', '#2a9d8f', '#457b9d'];
  for (let panel = 0; panel < 2; panel++) {
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      game.particles.push({
        panel,
        x: diff.x + Math.cos(angle) * (38 + (i % 3) * 9),
        y: diff.y + Math.sin(angle) * (38 + (i % 3) * 9),
        vx: 0, vy: 0, r: 4.5, colour: colours[i % colours.length], life: 1,
      });
    }
  }
}

export function applyShot(game, shot, now) {
  game.paused = true;
  game.frozenTime = 4200;
  if (shot === 'cover') {
    game.beginLevel(0);
    for (const index of [0, 1, 3]) markFound(game, game.run.diffs[index], now);
    // Three chained finds: one short of the x4 that lights the combo rail,
    // so the cover keeps the clean two-picture frame.
    game.run.combo = 3;
    game.run.bestCombo = 3;
    game.run.clicks = 3;
    game.run.score = 350;
    game.run.timeLeft = 161;
    game.run.timeUsed = 49;
    game.message = 'Found it — the big sail changed colour!  +100';
    scatterParticles(game, game.run.diffs[0]);
    game.screen = 'play';
  } else if (shot === 'map') {
    game.progress = {
      unlocked: 6,
      stars: { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2 },
      bestScores: { 0: 1250, 1: 980, 2: 860, 3: 1105, 4: 940 },
      totalScore: 5135,
    };
    game.beginLevel(5);
    game.screen = 'map';
  } else if (shot === 'hard') {
    game.progress.unlocked = 12;
    game.beginLevel(11);
    for (let i = 0; i < 5; i++) markFound(game, game.run.diffs[i], now);
    game.run.clicks = 7;
    game.run.mistakes = 2;
    game.run.score = 640;
    game.run.hintsLeft = 1;
    game.run.hintsUsed = 2;
    // Five chained finds after the early mistakes: the gutter combo rail
    // is lit, popping the +140 the fifth chained find just earned.
    game.run.combo = 5;
    game.run.bestCombo = 5;
    game.run.comboPopup = { text: '+140', until: now + 60000 };
    game.run.timeLeft = 24;
    game.run.timeUsed = 151;
    game.run.hintDiffId = game.run.diffs[5].id;
    game.run.hintUntil = now + 60000;
    game.message = 'Two to go — the hint ring is pulsing. Hurry!';
    game.screen = 'play';
  } else if (shot === 'result') {
    game.beginLevel(0);
    for (const diff of game.run.diffs) markFound(game, diff, now);
    game.run.combo = 7;
    game.run.bestCombo = 7;
    game.run.clicks = 7;
    game.run.score = 850;
    game.run.timeLeft = 80;
    game.run.timeUsed = 74;
    game.run.finished = true;
    game.result = { stars: 3, finalScore: 1250, accuracy: 100, timeBonus: 400 };
    game.resultAt = now - 2500;
    game.progress.unlocked = Math.max(game.progress.unlocked, 2);
    game.progress.stars[0] = 3;
    game.screen = 'result';
  }
  return game;
}
