// differences.js — the registry of every change hiding in Teluk Arang.
//
// Six scenes, fifty-seven differences, fifteen named neighbours. Each scene
// file declares its own differences beside the drawing that contains them;
// this module gathers them in campaign order and answers the two questions
// the hunt asks: "did that tap land on a difference?" and "which quarter of
// the picture should the hint ring pulse around?".

import { dawnHarbour, lighthouseCliff } from './scenes-harbour.js';
import { nightMarket, morningStation } from './scenes-town.js';
import { templeFestival, rainyAlley } from './scenes-festival.js';

export const GAME_TITLE = 'Sinta & the 7 Bells of Teluk Arang';

export const SCENES = [dawnHarbour, nightMarket, lighthouseCliff, morningStation, templeFestival, rainyAlley];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, scene) => sum + scene.diffs.length, 0);

// The fifteen neighbours who appear across the six pictures, in the order a
// campaign player first meets them. The trophy screen names them all.
export const NEIGHBOURS = [
  'Sinta',
  'Bimo',
  'Pak Darma',
  'Ibu Rara',
  'Dimas',
  'Nenek Sari',
  'Keeper Bram',
  'Ayu',
  'Pak Hadi',
  'Lestari',
  'Dewi the dancer',
  'Larasati',
  'Raka',
  'Mbak Tini',
  'Pak Wiryo',
];

export const DENSITY_LINE = `6 scenes · ${TOTAL_DIFFERENCES} differences · ${NEIGHBOURS.length} named neighbours`;

// The changed panel switches on every difference in the scene at once; the
// original panel switches on none. The hunt tracks which have been found.
export function altSetFor(scene) {
  return new Set(scene.diffs.map((diff) => diff.id));
}

// Hit-test a tap in panel coordinates (600×450) against the differences not
// yet found. The nearest difference within its radius wins, so overlapping
// rings never steal each other's taps. Pure function — unit-tested in Node.
export function hitTest(scene, foundIds, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of scene.diffs) {
    if (foundIds.has(diff.id)) continue;
    const distance = Math.hypot(diff.x - x, diff.y - y);
    if (distance <= diff.r && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

// Which quarter of the picture a difference sits in, for the first hint.
export function quadrantOf(diff) {
  const east = diff.x >= 300;
  const south = diff.y >= 225;
  return {
    name: `${south ? 'lower' : 'upper'} ${east ? 'right' : 'left'}`,
    cx: east ? 450 : 150,
    cy: south ? 337 : 112,
    r: 116,
  };
}

// A tighter ring for the second hint on the same difference: centred halfway
// between the quarter's heart and the difference itself, never exactly on it.
export function narrowRingOf(diff) {
  const quarter = quadrantOf(diff);
  return {
    name: quarter.name,
    cx: Math.round((quarter.cx + diff.x) / 2),
    cy: Math.round((quarter.cy + diff.y) / 2),
    r: 64,
  };
}
