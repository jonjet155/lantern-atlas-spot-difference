// Pointer and keyboard input, translated into game actions. Canvas pixels
// are scaled back to the fixed 1280x800 logical stage, then to scene
// coordinates inside whichever picture panel was clicked.

import { PANEL_X, PANEL_Y, VIEW_W, VIEW_H } from './hud.js';
import { SCENE_W, SCENE_H } from './scene.js';

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export function panelAt(point) {
  for (let panel = 0; panel < 2; panel++) {
    const x = point.x - PANEL_X[panel];
    const y = point.y - PANEL_Y;
    if (x >= 0 && x <= SCENE_W && y >= 0 && y <= SCENE_H) {
      return { panel, sceneX: x, sceneY: y };
    }
  }
  return null;
}

export function buttonAt(buttons, point) {
  return buttons.find((button) => !button.disabled
    && point.x >= button.x && point.x <= button.x + button.w
    && point.y >= button.y && point.y <= button.y + button.h) || null;
}

export function nodeAt(nodes, point) {
  return nodes.find((node) => Math.hypot(point.x - node.x, point.y - node.y) <= node.r + 8) || null;
}

export function keyAction(event) {
  const key = event.key.toLowerCase();
  if (key === 'h') return 'hint';
  if (key === 'r') return 'restart';
  if (key === 'm') return 'sound';
  if (key === 'escape') return 'map-toggle';
  if (key === 'enter' || key === ' ') return 'confirm';
  if (/^[1-9]$/.test(key)) return `level-${key}`;
  return null;
}
