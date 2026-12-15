// Campaign progress, scoring and stars. Progress persists in localStorage
// when the browser allows it, but the game never depends on it to start.

import { LEVELS, HINTS_PER_LEVEL } from './levels.js';
import { buildScene } from './scene.js';
import { baseState, mutatedState, resolveDifferences } from './differences.js';

const SAVE_KEY = 'lantern-atlas-save-v1';

export function loadProgress() {
  const fresh = { unlocked: 1, stars: {}, bestScores: {}, totalScore: 0 };
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    return {
      unlocked: Math.min(LEVELS.length, Math.max(1, parsed.unlocked || 1)),
      stars: parsed.stars || {},
      bestScores: parsed.bestScores || {},
      totalScore: parsed.totalScore || 0,
    };
  } catch {
    return fresh;
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Private mode or a full store: the campaign still plays for this visit.
  }
}

export function startLevel(levelIndex) {
  const level = LEVELS[levelIndex];
  const scene = buildScene(level);
  const diffs = resolveDifferences(level, scene);
  return {
    levelIndex,
    level,
    scene,
    diffs,
    leftState: baseState(level, scene),
    rightState: mutatedState(level, scene, diffs),
    foundCount: 0,
    mistakes: 0,
    clicks: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    score: 0,
    timeLeft: level.time,
    timeUsed: 0,
    finished: false,
    failed: false,
    hintDiffId: null,
    hintUntil: 0,
    lastFoundAt: 0,
    combo: 0,
    bestCombo: 0,
    comboExpiresAt: 0,
  };
}

export function accuracyOf(run) {
  if (run.clicks === 0) return 100;
  return Math.round((run.foundCount / run.clicks) * 100);
}

export function starsForRun(run) {
  const accuracy = accuracyOf(run);
  const timeShare = run.timeLeft / run.level.time;
  if (accuracy >= 85 && run.hintsUsed === 0 && timeShare > 0.18) return 3;
  if (accuracy >= 65 && run.hintsUsed <= 1) return 2;
  return 1;
}

export function completeLevel(progress, run) {
  const stars = starsForRun(run);
  const timeBonus = Math.round(run.timeLeft) * 5;
  const finalScore = run.score + timeBonus;
  const key = String(run.levelIndex);
  progress.stars[key] = Math.max(progress.stars[key] || 0, stars);
  progress.bestScores[key] = Math.max(progress.bestScores[key] || 0, finalScore);
  progress.unlocked = Math.max(progress.unlocked, Math.min(LEVELS.length, run.levelIndex + 2));
  progress.totalScore = Object.values(progress.bestScores)
    .reduce((sum, value) => sum + value, 0);
  saveProgress(progress);
  return { stars, timeBonus, finalScore, accuracy: accuracyOf(run) };
}

export function totalStars(progress) {
  return Object.values(progress.stars).reduce((sum, value) => sum + value, 0);
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
