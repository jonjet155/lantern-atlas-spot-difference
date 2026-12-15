// Staged screenshot states (?shot=cover|map|hard|result). Each one sets up
// the real game state — found markers, counters, combo, timers, popups and
// stars are the game's own, frozen mid-play so a headless browser can
// photograph them. Numbers are kept internally consistent: score is what
// the staged clicks, combo chain, hints and penalties actually add up to.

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
    // Three chained finds — sail, shop sign, vanished cat — combo ×3 with
    // the +120 popup still floating over the sail. 100+110+120 = 330.
    game.beginLevel(0);
    for (const index of [0, 1, 2]) markFound(game, game.run.diffs[index], now);
    game.run.clicks = 3;
    game.run.combo = 3;
    game.run.bestCombo = 3;
    game.run.comboShare = 0.72;
    game.run.score = 330;
    game.run.timeLeft = 161;
    game.run.timeUsed = 49;
    game.message = 'Found it — the quay cat vanished!  +120';
    const sail = game.run.diffs[0];
    game.popups.push({
      panel: 1, x: sail.x - 24, y: sail.y - 76,
      text: '+120  COMBO ×3', colour: '#e94f37', start: now,
    });
    scatterParticles(game, sail);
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
    // Finale under pressure: five found, a hint ring pulsing on the cat,
    // 24 seconds left — and the last click was wrong, so the −25 · −5s
    // penalty popup and red cross are still on Picture B, combo lost.
    // Score: finds 100+110+120+130+140=600, hints −100, wrongs −75 → 425.
    game.progress.unlocked = 12;
    game.beginLevel(11);
    for (let i = 0; i < 5; i++) markFound(game, game.run.diffs[i], now);
    game.run.clicks = 8;
    game.run.mistakes = 3;
    game.run.combo = 0;
    game.run.bestCombo = 5;
    game.run.score = 425;
    game.run.hintsLeft = 1;
    game.run.hintsUsed = 2;
    game.run.timeLeft = 24;
    game.run.timeUsed = 151;
    game.run.hintDiffId = game.run.diffs[5].id;
    game.run.hintUntil = now + 60000;
    game.wrongMarks.push({ panel: 1, x: 196, y: 518, until: now + 60000 });
    game.popups.push({
      panel: 1, x: 196, y: 472,
      text: '−25 · −5s', colour: '#c91e1e', start: now,
    });
    game.message = 'Wrong click — combo lost! Follow the hint ring. Hurry!';
    game.screen = 'play';
  } else if (shot === 'result') {
    // A flawless chained hunt: 100+110+…+160 = 910, plus 400 time bonus
    // would be 1,310; staged final score keeps the same arithmetic.
    game.beginLevel(0);
    for (const diff of game.run.diffs) markFound(game, diff, now);
    game.run.clicks = 7;
    game.run.combo = 7;
    game.run.bestCombo = 7;
    game.run.score = 910;
    game.run.timeLeft = 80;
    game.run.timeUsed = 74;
    game.run.finished = true;
    game.result = { stars: 3, finalScore: 1310, accuracy: 100, timeBonus: 400 };
    game.resultAt = now - 2500;
    game.progress.unlocked = Math.max(game.progress.unlocked, 2);
    game.progress.stars[0] = 3;
    game.screen = 'result';
  }
  return game;
}
