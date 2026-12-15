// render-panels.js — turns a scene drawing into the two side-by-side
// pictures, with gold rings on found differences, the pulsing hint ring
// and the keyboard magnifier reticle laid over both. Overlay positions are
// percentages of the 600×450 panel, so they track any window size.

import { makeKit, PANEL_W, PANEL_H } from './scene-kit.js';
import { altSetFor } from './differences.js';

const pctX = (x) => `${(x / PANEL_W) * 100}%`;
const pctY = (y) => `${(y / PANEL_H) * 100}%`;
const pctSize = (r) => `${((r * 2) / PANEL_W) * 100}%`;

// One complete SVG picture. `variant` is 'original' (no differences) or
// 'changed' (every difference switched on); `uid` keeps gradient ids apart.
export function pictureSvg(scene, variant, uid) {
  const kit = makeKit(uid);
  const alt = variant === 'changed' ? altSetFor(scene) : new Set();
  const body = scene.draw(kit, alt);
  const label =
    variant === 'changed'
      ? `${scene.name}, changed picture with ${scene.diffs.length} differences`
      : `${scene.name}, original picture`;
  return kit.picture(body, label);
}

function foundRings(scene, foundIds) {
  return scene.diffs
    .filter((diff) => foundIds.has(diff.id))
    .map(
      (diff) =>
        `<div class="found-ring" style="left:${pctX(diff.x)};top:${pctY(diff.y)};width:${pctSize(diff.r)};aspect-ratio:1"></div>`,
    )
    .join('');
}

function hintRing(ring) {
  if (!ring) return '';
  return `<div class="hint-ring" style="left:${pctX(ring.cx)};top:${pctY(ring.cy)};width:${pctSize(ring.r)};aspect-ratio:1"></div>`;
}

// One panel of the pair. Both panels carry the same rings, so a find made
// on either picture is marked on both — the rule every player expects.
export function panelHtml(scene, variant, live, reticle) {
  const tag =
    variant === 'changed'
      ? `<div class="panel-tag changed">CHANGED · FIND ${scene.diffs.length}</div>`
      : `<div class="panel-tag">ORIGINAL</div>`;
  const reticleHtml = reticle
    ? `<div class="reticle${reticle.on ? ' on' : ''}" data-reticle style="left:${pctX(reticle.x)};top:${pctY(reticle.y)}"></div>`
    : '';
  return (
    `<div class="panel" data-panel="${variant}" role="button" aria-label="${variant} picture, tap a difference">` +
    pictureSvg(scene, variant, `${scene.id}-${variant}`) +
    tag +
    hintRing(live.hints.ring) +
    foundRings(scene, live.found) +
    reticleHtml +
    `</div>`
  );
}

export function panelsHtml(scene, live, reticle) {
  return (
    `<div class="panels">` +
    panelHtml(scene, 'original', live, reticle) +
    panelHtml(scene, 'changed', live, reticle) +
    `</div>`
  );
}

// Map-screen thumbnail: the original picture, cropped by CSS to the card.
export function thumbnailSvg(scene) {
  return pictureSvg(scene, 'original', `${scene.id}-thumb`);
}
