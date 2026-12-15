// main.js — boots Sinta & the 7 Bells of Teluk Arang, owns the screen
// state (map, hunt, complete card, pause, trophy), feeds taps and keys
// into hunt.js, and keeps the clock honest. Screenshot states arrive via
// ?shot=cover|map|play|end and freeze the clock on a composed moment.

import { SCENES } from './differences.js';
import {
  makeHunt,
  beginScene,
  currentScene,
  tapAt,
  useHint,
  tickClock,
  advance,
} from './hunt.js';
import { panelsHtml } from './render-panels.js';
import { topbarHtml, sceneStripHtml, footerHtml, mapHtml, completeCardHtml, pauseHtml, trophyHtml, formatClock } from './hud.js';
import * as sound from './sound.js';

const app = document.getElementById('app');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const state = {
  screen: 'map', // map | play | trophy
  mode: 'campaign',
  hunt: null,
  toast: { html: '', bad: false },
  paused: false,
  showComplete: false,
  reticle: { x: 300, y: 225, on: false },
  bestStars: loadBestStars(),
};

function loadBestStars() {
  try {
    return JSON.parse(localStorage.getItem('teluk-arang-stars') || '{}');
  } catch {
    return {};
  }
}

function saveBestStars() {
  try {
    localStorage.setItem('teluk-arang-stars', JSON.stringify(state.bestStars));
  } catch {
    // Private browsing may refuse storage; the hunt goes on regardless.
  }
}

function announce(message) {
  if (status) status.textContent = message;
}

// --- rendering ---------------------------------------------------------------

function render() {
  if (state.screen === 'map') {
    app.innerHTML = mapHtml(state.mode, state.bestStars);
    return;
  }
  if (state.screen === 'trophy') {
    app.innerHTML = trophyHtml(state.hunt);
    return;
  }
  const hunt = state.hunt;
  const scene = currentScene(hunt);
  let html =
    `<div class="stage">` +
    topbarHtml(hunt, sound.isMuted()) +
    sceneStripHtml(hunt, scene) +
    panelsHtml(scene, hunt.scene, state.reticle) +
    footerHtml(hunt, scene, state.toast) +
    `</div>`;
  if (state.paused) html += pauseHtml();
  if (state.showComplete) {
    const result = hunt.results[hunt.results.length - 1];
    const hasNext = hunt.sceneIndex < hunt.order.length - 1 && !(hunt.mode === 'blitz' && hunt.blitzLeft <= 0);
    html += completeCardHtml(hunt, scene, result, hasNext);
  }
  app.innerHTML = html;
}

// The clock updates in place four times a second; a full re-render every
// tick would restart the ring animations and waste the harbour's calm.
function refreshClock() {
  const hunt = state.hunt;
  if (!hunt || state.screen !== 'play') return;
  const clock = app.querySelector('[data-clock]');
  const fill = app.querySelector('[data-timer-fill]');
  if (clock) clock.textContent = formatClock(hunt.scene.timeLeft);
  if (fill) {
    const scene = currentScene(hunt);
    const limit = hunt.mode === 'blitz' ? 90 : 165 - scene.number * 10;
    const fraction = hunt.mode === 'zen' ? 1 : Math.max(0, Math.min(1, hunt.scene.timeLeft / limit));
    fill.style.width = `${fraction * 100}%`;
    fill.className = `timer-fill${hunt.scene.timeLeft <= 30 ? ' danger' : hunt.scene.timeLeft <= 60 ? ' warn' : ''}`;
  }
}

// --- hunt flow -----------------------------------------------------------------

function startHunt(mode, sceneId) {
  state.mode = mode;
  state.hunt = makeHunt(mode, sceneId);
  beginScene(state.hunt);
  state.screen = 'play';
  state.paused = false;
  state.showComplete = false;
  state.reticle.on = false;
  const scene = currentScene(state.hunt);
  state.toast = {
    html: `Find <b>${scene.diffs.length} differences</b> between the two pictures of ${scene.name}.`,
    bad: false,
  };
  announce(state.toast.html.replace(/<[^>]+>/g, ''));
  if (scene.number === 2 || scene.number === 3 || scene.number === 5) sound.startPad();
  else sound.stopPad();
  render();
}

function sceneFinished() {
  const hunt = state.hunt;
  const result = hunt.results[hunt.results.length - 1];
  const scene = currentScene(hunt);
  if (result.stars > (state.bestStars[scene.id] || 0)) {
    state.bestStars[scene.id] = result.stars;
    saveBestStars();
  }
  state.showComplete = true;
  sound.playBell(1);
  announce(`${scene.name} complete. ${result.found} of ${result.total} differences found.`);
  render();
}

function handleTap(panelX, panelY) {
  const hunt = state.hunt;
  if (!hunt || state.paused || state.showComplete) return;
  const outcome = tapAt(hunt, panelX, panelY);
  if (outcome.kind === 'found') {
    sound.playFind(outcome.streak);
    state.toast = {
      html: `Found: <b>${outcome.diff.name}</b> <span class="points">+${outcome.points}</span>${outcome.streak >= 2 ? ` · streak ${outcome.streak} 🔥` : ''}`,
      bad: false,
    };
    announce(`Found ${outcome.diff.name}.`);
    render();
    if (outcome.complete) sceneFinished();
  } else if (outcome.kind === 'wrong') {
    sound.playWrong();
    state.toast = {
      html:
        outcome.toll > 0
          ? `Not there — the bell tolls <b>−${outcome.toll} seconds</b> (wrong tap ${outcome.mistakes}).`
          : `Not there — <b>−25</b> and the streak is gone (wrong tap ${outcome.mistakes}).`,
      bad: true,
    };
    announce('That spot is the same in both pictures.');
    render();
    // Shake both panels and stamp a red X where the tap landed.
    app.querySelectorAll('.panel').forEach((panel) => {
      panel.classList.add('shake');
      const x = document.createElement('div');
      x.className = 'wrong-x';
      x.textContent = '✕';
      x.style.left = `${(panelX / 600) * 100}%`;
      x.style.top = `${(panelY / 450) * 100}%`;
      panel.appendChild(x);
    });
  }
}

function handleHint() {
  const hunt = state.hunt;
  if (!hunt || state.paused || state.showComplete) return;
  const ring = useHint(hunt);
  if (!ring) {
    state.toast = { html: 'No hints left in this scene — trust your eyes.', bad: true };
    render();
    return;
  }
  sound.playHint();
  state.toast = {
    html: `🔔 The bell-note points to the <b>${ring.name}</b>. (−150, −10s)`,
    bad: false,
  };
  announce(`Hint: look in the ${ring.name} of the picture.`);
  render();
}

function toMap() {
  sound.stopPad();
  state.screen = 'map';
  state.paused = false;
  state.showComplete = false;
  render();
}

function toTrophy() {
  sound.stopPad();
  sound.playFanfare();
  state.screen = 'trophy';
  state.showComplete = false;
  announce(`Campaign complete. Final score ${state.hunt.score}.`);
  render();
}

// --- events ----------------------------------------------------------------------

app.addEventListener('click', (event) => {
  const panel = event.target.closest('[data-panel]');
  if (panel && state.screen === 'play') {
    const rect = panel.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 600;
    const y = ((event.clientY - rect.top) / rect.height) * 450;
    handleTap(x, y);
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'mode') {
    state.mode = button.dataset.mode;
    render();
  } else if (action === 'play-scene') {
    startHunt(state.mode, button.dataset.scene);
  } else if (action === 'hint') {
    handleHint();
  } else if (action === 'pause') {
    state.paused = true;
    render();
  } else if (action === 'resume') {
    state.paused = false;
    render();
  } else if (action === 'mute') {
    sound.toggleMute();
    render();
  } else if (action === 'to-map') {
    toMap();
  } else if (action === 'replay-scene') {
    startHunt(state.hunt.mode, currentScene(state.hunt).id);
  } else if (action === 'next-scene') {
    state.showComplete = false;
    if (advance(state.hunt)) {
      const scene = currentScene(state.hunt);
      state.toast = { html: `Find <b>${scene.diffs.length} differences</b> in ${scene.name}.`, bad: false };
      render();
    } else {
      toTrophy();
    }
  } else if (action === 'finish') {
    toTrophy();
  } else if (action === 'play-again') {
    startHunt(state.mode, null);
  }
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') {
    sound.toggleMute();
    render();
    return;
  }
  if (state.screen === 'map') {
    const index = Number.parseInt(key, 10) - 1;
    if (index >= 0 && index < SCENES.length) startHunt(state.mode, SCENES[index].id);
    return;
  }
  if (state.screen !== 'play') return;
  if (key === 'p' || key === 'escape') {
    state.paused = !state.paused;
    render();
  } else if (key === 'h') {
    handleHint();
  } else if (key.startsWith('arrow')) {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 16;
    state.reticle.on = true;
    if (key === 'arrowleft') state.reticle.x -= step;
    if (key === 'arrowright') state.reticle.x += step;
    if (key === 'arrowup') state.reticle.y -= step;
    if (key === 'arrowdown') state.reticle.y += step;
    state.reticle.x = Math.max(8, Math.min(592, state.reticle.x));
    state.reticle.y = Math.max(8, Math.min(442, state.reticle.y));
    app.querySelectorAll('[data-reticle]').forEach((el) => {
      el.classList.add('on');
      el.style.left = `${(state.reticle.x / 600) * 100}%`;
      el.style.top = `${(state.reticle.y / 450) * 100}%`;
    });
  } else if (key === 'enter' && state.reticle.on) {
    handleTap(state.reticle.x, state.reticle.y);
  } else {
    const index = Number.parseInt(key, 10) - 1;
    if (index >= 0 && index < SCENES.length) startHunt(state.mode, SCENES[index].id);
  }
});

// The hunt clock. Frozen for screenshot states so composed moments hold.
if (!shot) {
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    const dt = (now - last) / 1000;
    last = now;
    if (state.screen !== 'play' || state.paused || state.showComplete || !state.hunt) return;
    if (tickClock(state.hunt, dt) === 'timeout') {
      state.toast = { html: 'Time! The bell tolls over Teluk Arang.', bad: true };
      sceneFinished();
    } else {
      refreshClock();
    }
  }, 200);
}

// --- screenshot states -------------------------------------------------------------
// Composed, deterministic moments for the four dossier screenshots.

function composeShot() {
  if (shot === 'map') {
    state.bestStars = { harbour: 3, market: 2, lighthouse: 3, station: 1 };
    state.screen = 'map';
    render();
    return;
  }
  if (shot === 'cover' || shot === 'play') {
    const sceneId = shot === 'cover' ? 'lighthouse' : 'festival';
    state.hunt = makeHunt('campaign', sceneId);
    beginScene(state.hunt);
    state.screen = 'play';
    const hunt = state.hunt;
    if (shot === 'cover') {
      // Four gold rings, five still hiding, streak burning.
      for (const id of ['moon-shape', 'middle-stripe', 'telescope', 'goat-bell']) hunt.scene.found.add(id);
      hunt.scene.streak = 4;
      hunt.scene.bestStreak = 4;
      hunt.scene.hints.left = 2;
      hunt.scene.timeLeft = 74;
      hunt.score = 1850;
      state.toast = {
        html: `Found: <b>Putih the goat's bell</b> <span class="points">+300</span> · streak 4 🔥`,
        bad: false,
      };
    } else {
      for (const id of ['festival-banner', 'bunting-flag', 'offering-top', 'dewi-fan', 'great-gong'])
        hunt.scene.found.add(id);
      hunt.scene.streak = 3;
      hunt.scene.bestStreak = 5;
      hunt.scene.timeLeft = 42;
      hunt.score = 3420;
      useHint(hunt); // pulses a ring around the next hiding place
      hunt.score = 3420; // keep the composed score after the hint's cost
      hunt.scene.timeLeft = 42;
      state.toast = {
        html: `🔔 The bell-note points <b>upper right</b>. (−150, −10s)`,
        bad: false,
      };
    }
    render();
    return;
  }
  if (shot === 'end') {
    state.hunt = makeHunt('campaign', null);
    beginScene(state.hunt);
    state.hunt.score = 12480;
    state.hunt.totalFound = 57;
    state.hunt.totalMistakes = 9;
    state.hunt.results = SCENES.map((scene, i) => ({
      sceneId: scene.id,
      found: scene.diffs.length,
      total: scene.diffs.length,
      mistakes: [1, 2, 1, 2, 2, 1][i],
      bestStreak: [7, 6, 8, 5, 6, 7][i],
      timeUsed: 96 + i * 11,
      timeBonus: 240,
      stars: [3, 3, 3, 2, 3, 2][i],
      timedOut: false,
    }));
    state.screen = 'trophy';
    render();
    return;
  }
  render();
}

composeShot();
