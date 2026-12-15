// hints.js — three hints per scene, each one a bell-note that points
// without giving the game away. The first hint pulses a ring around the
// quarter of the picture hiding a difference; asking again about the same
// difference narrows the ring. A hint costs 150 points and ten seconds,
// so the counter, not the hint button, stays the hero.

import { quadrantOf, narrowRingOf } from './differences.js';

export const HINTS_PER_SCENE = 3;
export const HINT_SCORE_COST = 150;
export const HINT_TIME_COST = 10;

export function makeHintState() {
  return { left: HINTS_PER_SCENE, targetId: null, narrowed: false, ring: null };
}

// Choose the next hint for a scene. Prefers narrowing the current target
// while it is still unfound; otherwise picks the unfound difference that
// has waited longest in list order, so hints sweep the picture fairly.
// Returns null when no hints remain or everything is already found.
export function nextHint(scene, foundIds, state) {
  if (state.left <= 0) return null;
  const unfound = scene.diffs.filter((diff) => !foundIds.has(diff.id));
  if (unfound.length === 0) return null;

  const current = unfound.find((diff) => diff.id === state.targetId);
  if (current && !state.narrowed) {
    state.narrowed = true;
    state.ring = narrowRingOf(current);
  } else {
    const target = unfound[0];
    state.targetId = target.id;
    state.narrowed = false;
    state.ring = quadrantOf(target);
  }
  state.left -= 1;
  return state.ring;
}

// Once the hinted difference is found, the ring retires with it.
export function clearHintIfFound(state, diffId) {
  if (state.targetId === diffId) {
    state.targetId = null;
    state.narrowed = false;
    state.ring = null;
  }
}
