// hud.js — everything around the pictures: the title bar with score,
// streak and clock; the big remaining counter; progress pips and the
// find toast; plus the map, scene-complete, pause and trophy screens.

import { GAME_TITLE, DENSITY_LINE, SCENES, NEIGHBOURS, TOTAL_DIFFERENCES } from './differences.js';
import { MODES, sceneTimeLimit, streakMultiplier } from './hunt.js';
import { thumbnailSvg } from './render-panels.js';

export function formatClock(seconds) {
  if (!Number.isFinite(seconds)) return '∞';
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function timerClass(hunt) {
  const left = hunt.scene.timeLeft;
  if (left <= 30) return 'danger';
  if (left <= 60) return 'warn';
  return '';
}

function timerFraction(hunt, scene) {
  if (hunt.mode === 'zen') return 1;
  const limit = hunt.mode === 'blitz' ? 90 : sceneTimeLimit(scene);
  return Math.max(0, Math.min(1, hunt.scene.timeLeft / limit));
}

export function topbarHtml(hunt, muted) {
  const scene = SCENES.find((s) => s.id === hunt.scene.sceneId);
  const streak = hunt.scene.streak;
  const multiplier = streakMultiplier(streak);
  const streakText = streak >= 2 ? `${streak} 🔥 ×${multiplier}` : `${streak}`;
  return `
  <header class="topbar">
    <div class="brand">
      <div class="bell">🔔</div>
      <div>
        <h1>${GAME_TITLE}</h1>
        <div class="density">${DENSITY_LINE}</div>
      </div>
    </div>
    <div class="hud-right">
      <div class="stat"><div class="label">Score</div><div class="value" data-score>${hunt.score.toLocaleString('en-US')}</div></div>
      <div class="stat"><div class="label">Streak</div><div class="value${streak >= 2 ? ' streak-hot' : ''}" data-streak>${streakText}</div></div>
      <div class="stat timer-wrap">
        <div class="label">${hunt.mode === 'blitz' ? 'Blitz clock' : 'Time left'}</div>
        <div class="value" data-clock>${formatClock(hunt.scene.timeLeft)}</div>
        <div class="timer-bar"><div class="timer-fill ${timerClass(hunt)}" data-timer-fill style="width:${timerFraction(hunt, scene) * 100}%"></div></div>
      </div>
      <button class="btn-gold" data-action="hint" ${hunt.scene.hints.left === 0 ? 'disabled' : ''}>💡 Hint · ${hunt.scene.hints.left}</button>
      <button class="btn-icon" data-action="pause" title="Pause (P)">⏸</button>
      <button class="btn-icon" data-action="mute" title="Sound (M)">${muted ? '🔇' : '🔊'}</button>
    </div>
  </header>`;
}

export function sceneStripHtml(hunt, scene) {
  const found = hunt.scene.found.size;
  const remain = scene.diffs.length - found;
  return `
  <div class="scene-strip">
    <div class="scene-name">${scene.number}. ${scene.name}<span class="place">${scene.place} · with ${scene.neighbours.join(', ')}</span></div>
    <div class="counter-pill">${found} of ${scene.diffs.length} found · <span class="remain">${remain} remain</span></div>
    <div class="mode-tag">${MODES[hunt.mode].label} · scene ${hunt.sceneIndex + 1} of ${hunt.order.length}</div>
  </div>`;
}

export function footerHtml(hunt, scene, toast) {
  const pips = scene.diffs
    .map((diff) => `<div class="pip${hunt.scene.found.has(diff.id) ? ' found' : ''}">✓</div>`)
    .join('');
  return `
  <footer class="footer">
    <div class="progress-bells" title="Differences found">${pips}</div>
    <div class="toast${toast.bad ? ' bad' : ''}" data-toast>${toast.html}</div>
    <div class="keys"><b>click</b> either picture · <b>H</b> hint · <b>arrows</b>+<b>Enter</b> · <b>P</b> pause · <b>M</b> sound</div>
  </footer>`;
}

// --- map / title screen -----------------------------------------------------

function starRow(stars) {
  return '★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars));
}

export function mapHtml(selectedMode, bestStars) {
  const modes = Object.values(MODES)
    .map(
      (mode) => `
      <button class="mode-btn${mode.id === selectedMode ? ' selected' : ''}" data-action="mode" data-mode="${mode.id}">
        <div class="mode-name">${mode.label}</div>
        <div class="mode-blurb">${mode.blurb}</div>
      </button>`,
    )
    .join('');
  const cards = SCENES.map((scene) => {
    const stars = bestStars[scene.id] || 0;
    return `
    <button class="scene-card" data-action="play-scene" data-scene="${scene.id}">
      <div class="thumb">${thumbnailSvg(scene)}</div>
      <div class="card-num">${scene.number}</div>
      <div class="card-shade">
        <div class="card-name">${scene.name}</div>
        <div class="card-meta">
          <span>${scene.place} · ${scene.diffs.length} differences · ${scene.neighbours.join(', ')}</span>
          <span class="card-stars">${starRow(stars)}</span>
        </div>
      </div>
    </button>`;
  }).join('');
  return `
  <div class="stage">
    <div class="map-head">
      <h1>🔔 ${GAME_TITLE}</h1>
      <div class="density">${DENSITY_LINE}</div>
      <div class="pitch">Two pictures of the harbour town, near-identical. Tap every change — a ribbon gone, a sign renumbered, a goat's bell missing — before the bell tolls.</div>
    </div>
    <div class="mode-row">${modes}</div>
    <div class="scene-grid">${cards}</div>
    <div class="howto">Pick a scene to start there, or press <b>1–6</b>. Finds score <b>100</b>, streaks multiply to <b>×5</b>, a hint costs <b>150 + 10s</b>, every 3rd wrong tap tolls <b>10 seconds</b>.</div>
  </div>`;
}

// --- overlays -----------------------------------------------------------------

export function completeCardHtml(hunt, scene, result, hasNext) {
  const stars = '★'.repeat(result.stars) + `<span class="dim">${'★'.repeat(3 - result.stars)}</span>`;
  const heading = result.timedOut
    ? 'The bell tolls…'
    : result.found === result.total
      ? 'Every difference found!'
      : 'Scene complete';
  const bonus = result.timeBonus > 0 ? `<div class="stat"><div class="label">Time bonus</div><div class="value">+${result.timeBonus}</div></div>` : '';
  return `
  <div class="overlay">
    <div class="card">
      <h2>${heading}</h2>
      <div class="stars">${stars}</div>
      <div>${scene.name} — ${result.found} of ${result.total} differences</div>
      <div class="stat-grid">
        <div class="stat"><div class="label">Score</div><div class="value">${hunt.score.toLocaleString('en-US')}</div></div>
        <div class="stat"><div class="label">Best streak</div><div class="value">${result.bestStreak} 🔥</div></div>
        <div class="stat"><div class="label">Wrong taps</div><div class="value">${result.mistakes}</div></div>
        ${bonus}
      </div>
      <div class="btn-row">
        <button class="btn-ghost" data-action="to-map">Map</button>
        <button class="btn-ghost" data-action="replay-scene">Replay scene</button>
        ${hasNext ? '<button class="btn-gold" data-action="next-scene">Next scene →</button>' : '<button class="btn-gold" data-action="finish">Ring the 7 bells 🔔</button>'}
      </div>
    </div>
  </div>`;
}

export function pauseHtml() {
  return `
  <div class="overlay">
    <div class="card">
      <h2>⏸ Paused</h2>
      <div style="margin:10px 0 20px">The harbour holds its breath. The clock is stopped.</div>
      <div class="btn-row">
        <button class="btn-ghost" data-action="to-map">Map</button>
        <button class="btn-gold" data-action="resume">Keep hunting</button>
      </div>
    </div>
  </div>`;
}

export function trophyHtml(hunt) {
  const chips = NEIGHBOURS.map((name) => `<span class="chip">${name}</span>`).join('');
  const results = hunt.results
    .map((result) => {
      const scene = SCENES.find((s) => s.id === result.sceneId);
      return `<div class="result-chip"><b>${scene.number}. ${scene.name}</b>${result.found}/${result.total} found · <span class="gold">${starRow(result.stars)}</span></div>`;
    })
    .join('');
  return `
  <div class="stage trophy-stage">
    <div class="trophy-bell">🔔</div>
    <h1>The 7 Bells of Teluk Arang</h1>
    <div class="sub">All ${TOTAL_DIFFERENCES} differences hunted across 6 scenes — ${hunt.totalFound} found, ${hunt.totalMistakes} wrong taps, and every neighbour accounted for:</div>
    <div class="trophy-score">${hunt.score.toLocaleString('en-US')}</div>
    <div class="neighbour-chips">${chips}</div>
    <div class="trophy-thumbs">${SCENES.map((scene) => `<div class="trophy-thumb">${thumbnailSvg(scene)}<span>${scene.number}. ${scene.name}</span></div>`).join('')}</div>
    <div class="scene-results">${results}</div>
    <div class="btn-row" style="display:flex;gap:12px">
      <button class="btn-ghost" data-action="to-map">Back to the map</button>
      <button class="btn-gold" data-action="play-again">Hunt again</button>
    </div>
  </div>`;
}
