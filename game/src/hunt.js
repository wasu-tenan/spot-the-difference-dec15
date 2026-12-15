// hunt.js — the rules of the hunt: four modes, the clock, the streak
// multiplier, mistake tolls and star ratings. This module owns state and
// arithmetic only; render-panels.js draws it and main.js feeds it taps.

import { SCENES, hitTest } from './differences.js';
import { makeHintState, nextHint, clearHintIfFound, HINT_SCORE_COST, HINT_TIME_COST } from './hints.js';
import { seededRandom } from './scene-kit.js';

export const MODES = {
  campaign: { id: 'campaign', label: 'Campaign', blurb: 'All 6 scenes in order, clock ticking' },
  zen: { id: 'zen', label: 'Zen', blurb: 'No clock, no tolls — just looking' },
  blitz: { id: 'blitz', label: 'Blitz 90', blurb: '90 seconds, as many scenes as you can' },
  daily: { id: 'daily', label: 'Daily Bell', blurb: "Today's seeded shuffle of the six scenes" },
};

// Campaign clocks tighten as the differences multiply: 150s down to 100s.
export function sceneTimeLimit(scene) {
  return 165 - scene.number * 10;
}

export function streakMultiplier(streak) {
  if (streak >= 6) return 5;
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}

// The Daily Bell shuffles scene order with a seed from the calendar date,
// so everyone hunting today walks Teluk Arang in the same order.
export function dailyOrder(date = new Date()) {
  const seed = date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  const rand = seededRandom(seed);
  const order = SCENES.map((scene) => scene.id);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function makeHunt(modeId = 'campaign', startSceneId = null) {
  const order =
    modeId === 'daily' ? dailyOrder() : SCENES.map((scene) => scene.id);
  const startIndex = startSceneId ? Math.max(0, order.indexOf(startSceneId)) : 0;
  return {
    mode: modeId,
    order,
    sceneIndex: startIndex,
    score: 0,
    totalFound: 0,
    totalMistakes: 0,
    blitzLeft: 90,
    results: [], // one entry per finished scene
    scene: null, // live per-scene state, set by beginScene
  };
}

export function currentScene(hunt) {
  return SCENES.find((scene) => scene.id === hunt.order[hunt.sceneIndex]);
}

export function beginScene(hunt) {
  const scene = currentScene(hunt);
  hunt.scene = {
    sceneId: scene.id,
    found: new Set(),
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
    hints: makeHintState(),
    timeLeft: hunt.mode === 'zen' ? Infinity : sceneTimeLimit(scene),
    timeUsed: 0,
    finished: false,
    timedOut: false,
  };
  return hunt.scene;
}

// One tap, in panel coordinates. Returns what happened so the caller can
// ring, shake, chime or toll accordingly.
export function tapAt(hunt, x, y) {
  const live = hunt.scene;
  if (!live || live.finished) return { kind: 'ignored' };
  const scene = currentScene(hunt);
  const diff = hitTest(scene, live.found, x, y);
  if (diff) {
    live.found.add(diff.id);
    live.streak += 1;
    live.bestStreak = Math.max(live.bestStreak, live.streak);
    const points = 100 * streakMultiplier(live.streak);
    hunt.score += points;
    hunt.totalFound += 1;
    clearHintIfFound(live.hints, diff.id);
    const complete = live.found.size === scene.diffs.length;
    if (complete) finishScene(hunt, false);
    return { kind: 'found', diff, points, streak: live.streak, complete };
  }
  live.streak = 0;
  live.mistakes += 1;
  hunt.totalMistakes += 1;
  let toll = 0;
  if (hunt.mode !== 'zen') {
    hunt.score = Math.max(0, hunt.score - 25);
    // Every third mistake, the harbour bell tolls ten seconds away.
    if (live.mistakes % 3 === 0) {
      toll = 10;
      live.timeLeft = Math.max(0, live.timeLeft - toll);
      if (hunt.mode === 'blitz') hunt.blitzLeft = Math.max(0, hunt.blitzLeft - toll);
    }
  }
  return { kind: 'wrong', mistakes: live.mistakes, toll };
}

export function useHint(hunt) {
  const live = hunt.scene;
  if (!live || live.finished) return null;
  const ring = nextHint(currentScene(hunt), live.found, live.hints);
  if (!ring) return null;
  hunt.score = Math.max(0, hunt.score - HINT_SCORE_COST);
  if (hunt.mode !== 'zen') live.timeLeft = Math.max(0, live.timeLeft - HINT_TIME_COST);
  return ring;
}

// Advance the clock by dt seconds. Returns 'timeout' when a scene clock
// (or the blitz clock) runs out, so the caller can close the scene.
export function tickClock(hunt, dt) {
  const live = hunt.scene;
  if (!live || live.finished || hunt.mode === 'zen') return null;
  live.timeUsed += dt;
  if (hunt.mode === 'blitz') {
    hunt.blitzLeft -= dt;
    live.timeLeft = hunt.blitzLeft;
    if (hunt.blitzLeft <= 0) {
      hunt.blitzLeft = 0;
      finishScene(hunt, true);
      return 'timeout';
    }
    return null;
  }
  live.timeLeft -= dt;
  if (live.timeLeft <= 0) {
    live.timeLeft = 0;
    finishScene(hunt, true);
    return 'timeout';
  }
  return null;
}

export function starsFor(live, scene) {
  const foundAll = live.found.size === scene.diffs.length;
  if (!foundAll) return live.found.size >= scene.diffs.length - 2 ? 1 : 0;
  const accuracy = live.found.size / Math.max(1, live.found.size + live.mistakes);
  if (accuracy >= 0.85 && live.hints.left >= 2) return 3;
  if (accuracy >= 0.6) return 2;
  return 1;
}

function finishScene(hunt, timedOut) {
  const live = hunt.scene;
  const scene = currentScene(hunt);
  live.finished = true;
  live.timedOut = timedOut;
  let timeBonus = 0;
  if (!timedOut && hunt.mode === 'campaign') {
    timeBonus = Math.round(live.timeLeft) * 5;
    hunt.score += timeBonus;
  }
  const result = {
    sceneId: scene.id,
    found: live.found.size,
    total: scene.diffs.length,
    mistakes: live.mistakes,
    bestStreak: live.bestStreak,
    timeUsed: Math.round(live.timeUsed),
    timeBonus,
    stars: starsFor(live, scene),
    timedOut,
  };
  hunt.results.push(result);
  return result;
}

// Move to the next scene; returns false when the hunt is over (last scene
// done, or the blitz clock spent).
export function advance(hunt) {
  if (hunt.mode === 'blitz' && hunt.blitzLeft <= 0) return false;
  if (hunt.sceneIndex >= hunt.order.length - 1) return false;
  hunt.sceneIndex += 1;
  beginScene(hunt);
  return true;
}

export function remainingCount(hunt) {
  const scene = currentScene(hunt);
  return scene.diffs.length - hunt.scene.found.size;
}
