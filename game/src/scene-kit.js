// scene-kit.js — the painter's box for Teluk Arang.
//
// Every picture in the game is hand-composed SVG built from these small
// primitives: people with names, boats, stalls, lanterns, cats. A scene
// function receives a kit bound to one panel (so gradient ids never collide
// between the left and right pictures) plus an `alt` set naming which
// differences are switched on in that panel. The original panel gets an
// empty set; the changed panel gets the scene's difference ids. One drawing
// therefore paints both pictures, and a difference can never drift away
// from the object it describes.

export const PANEL_W = 600;
export const PANEL_H = 450;

// Deterministic little random generator so sparkles, stars and rain fall in
// exactly the same place in both panels — only real differences may differ.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n) => Math.round(n * 10) / 10;

export function makeKit(uid) {
  const defs = [];
  const kit = { uid, defs };

  // Register a linear gradient and hand back its paint reference.
  kit.grad = (name, stops, vertical = true) => {
    const id = `${uid}-${name}`;
    const parts = stops
      .map(([offset, colour]) => `<stop offset="${offset}" stop-color="${colour}"/>`)
      .join('');
    defs.push(
      `<linearGradient id="${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${parts}</linearGradient>`,
    );
    return `url(#${id})`;
  };

  kit.sky = (stops) =>
    `<rect x="0" y="0" width="${PANEL_W}" height="${PANEL_H}" fill="${kit.grad('sky', stops)}"/>`;

  kit.rect = (x, y, w, h, fill, rx = 0, extra = '') =>
    `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${rx}" fill="${fill}" ${extra}/>`;

  kit.circ = (x, y, r, fill, extra = '') =>
    `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}" ${extra}/>`;

  kit.ell = (x, y, rx, ry, fill, extra = '') =>
    `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(rx)}" ry="${round(ry)}" fill="${fill}" ${extra}/>`;

  kit.line = (x1, y1, x2, y2, stroke, width = 2, extra = '') =>
    `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;

  kit.path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;

  kit.poly = (points, fill, extra = '') =>
    `<polygon points="${points.map(([x, y]) => `${round(x)},${round(y)}`).join(' ')}" fill="${fill}" ${extra}/>`;

  kit.text = (x, y, words, size, fill, anchor = 'middle', weight = 'bold', family = 'Georgia, serif') =>
    `<text x="${round(x)}" y="${round(y)}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" letter-spacing="0.5">${words}</text>`;

  // --- sky furniture -------------------------------------------------------

  kit.sun = (x, y, r, core = '#ffd76a', halo = '#ffb84d') =>
    kit.circ(x, y, r * 2.1, halo, 'opacity="0.28"') +
    kit.circ(x, y, r * 1.45, halo, 'opacity="0.35"') +
    kit.circ(x, y, r, core);

  kit.moon = (x, y, r, crescent = true, colour = '#f6ead0') => {
    if (!crescent) return kit.circ(x, y, r * 1.7, colour, 'opacity="0.18"') + kit.circ(x, y, r, colour);
    const maskId = `${uid}-moonbite`;
    defs.push(
      `<mask id="${maskId}"><rect x="${x - r * 2}" y="${y - r * 2}" width="${r * 4}" height="${r * 4}" fill="white"/>` +
        `<circle cx="${round(x + r * 0.55)}" cy="${round(y - r * 0.3)}" r="${round(r * 0.88)}" fill="black"/></mask>`,
    );
    return (
      kit.circ(x, y, r * 1.8, colour, 'opacity="0.16"') +
      `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${colour}" mask="url(#${maskId})"/>`
    );
  };

  kit.cloud = (x, y, scale, colour, opacity = 0.9) => {
    const blobs = [
      [0, 0, 26],
      [24, -7, 20],
      [48, 0, 24],
      [24, 6, 22],
    ]
      .map(([dx, dy, r]) => kit.ell(x + dx * scale, y + dy * scale, r * scale, r * 0.55 * scale, colour))
      .join('');
    return `<g opacity="${opacity}">${blobs}</g>`;
  };

  kit.stars = (seed, count, topY = 190, colour = '#fff7dd') => {
    const rand = seededRandom(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = rand() * PANEL_W;
      const y = rand() * topY;
      const r = 0.9 + rand() * 1.7;
      out += kit.circ(x, y, r, colour, `opacity="${round(0.35 + rand() * 0.65)}"`);
    }
    return out;
  };

  // A gull is two shallow arcs; a flock reads instantly against any sky.
  kit.gull = (x, y, scale = 1, colour = '#33404f') =>
    `<path d="M ${round(x - 11 * scale)} ${round(y)} Q ${round(x - 4 * scale)} ${round(y - 7 * scale)} ${round(x)} ${round(y)} ` +
    `Q ${round(x + 4 * scale)} ${round(y - 7 * scale)} ${round(x + 11 * scale)} ${round(y)}" fill="none" stroke="${colour}" stroke-width="${round(2.2 * scale)}" stroke-linecap="round"/>`;

  kit.hills = (baseY, colour, bumps) => {
    // bumps: [x, peakHeight] pairs from left to right.
    let d = `M 0 ${PANEL_H} L 0 ${round(baseY - bumps[0][1])}`;
    for (let i = 0; i < bumps.length - 1; i++) {
      const [x1, h1] = bumps[i];
      const [x2, h2] = bumps[i + 1];
      d += ` Q ${round((x1 + x2) / 2)} ${round(baseY - Math.max(h1, h2) - 26)} ${round(x2)} ${round(baseY - h2)}`;
    }
    d += ` L ${PANEL_W} ${PANEL_H} Z`;
    return kit.path(d, colour);
  };

  // --- buildings -----------------------------------------------------------

  kit.windowPane = (x, y, w, h, lit, frame = '#3a2c22') =>
    kit.rect(x - 1.5, y - 1.5, w + 3, h + 3, frame, 2) +
    kit.rect(x, y, w, h, lit ? '#ffd76a' : '#2c3e50', 1) +
    kit.line(x + w / 2, y, x + w / 2, y + h, frame, 1.6) +
    kit.line(x, y + h / 2, x + w, y + h / 2, frame, 1.6);

  // A house with a pitched roof, door and a caller-chosen window pattern.
  // `litWindows` holds indexes (row-major) that glow; `skipWindow` drops one.
  kit.house = (x, groundY, w, h, opts = {}) => {
    const {
      wall = '#f2d8a7',
      roof = '#b5502f',
      door = '#6b4226',
      cols = 2,
      rows = 2,
      litWindows = [],
      skipWindow = -1,
      roofStyle = 'pitch',
    } = opts;
    const top = groundY - h;
    let out = kit.rect(x, top, w, h, wall, 3);
    out += kit.rect(x, top, w, 7, 'rgba(0,0,0,0.12)');
    if (roofStyle === 'pitch') {
      out += kit.poly(
        [
          [x - 8, top + 4],
          [x + w / 2, top - h * 0.34],
          [x + w + 8, top + 4],
        ],
        roof,
      );
      out += kit.poly(
        [
          [x - 8, top + 4],
          [x + w / 2, top - h * 0.34],
          [x + w / 2, top + 4],
        ],
        'rgba(255,255,255,0.14)',
      );
    } else {
      // Flat parapet roof for old-town shophouses.
      out += kit.rect(x - 5, top - 9, w + 10, 12, roof, 3);
    }
    const doorW = Math.min(24, w * 0.24);
    out += kit.rect(x + w / 2 - doorW / 2, groundY - h * 0.42, doorW, h * 0.42, door, 4);
    out += kit.circ(x + w / 2 + doorW / 2 - 5, groundY - h * 0.2, 2.2, '#ffd76a');
    const winW = Math.min(20, (w / cols) * 0.44);
    const winH = winW * 1.25;
    let index = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, index++) {
        if (index === skipWindow) continue;
        const wx = x + ((c + 0.5) * w) / cols - winW / 2;
        const wy = top + 14 + r * (h * 0.34);
        if (Math.abs(wx + winW / 2 - (x + w / 2)) < doorW && wy + winH > groundY - h * 0.46) continue;
        out += kit.windowPane(wx, wy, winW, winH, litWindows.includes(index));
      }
    }
    return out;
  };

  kit.sign = (x, y, w, h, words, bg = '#7a3b1e', fg = '#ffe9bd', size = 15) =>
    kit.rect(x, y, w, h, bg, 4) +
    kit.rect(x + 3, y + 3, w - 6, h - 6, 'none', 3, `stroke="${fg}" stroke-width="1.4" opacity="0.65"`) +
    kit.text(x + w / 2, y + h / 2 + size * 0.36, words, size, fg);

  kit.tree = (x, groundY, scale = 1, leaf = '#2e7d4f', leafDark = '#1f5c39') => {
    let out = kit.path(
      `M ${round(x - 5 * scale)} ${round(groundY)} Q ${round(x - 2 * scale)} ${round(groundY - 42 * scale)} ${round(x)} ${round(groundY - 58 * scale)} ` +
        `Q ${round(x + 3 * scale)} ${round(groundY - 42 * scale)} ${round(x + 6 * scale)} ${round(groundY)} Z`,
      '#6b4226',
    );
    const blobs = [
      [0, -86, 34],
      [-28, -66, 25],
      [28, -66, 26],
      [-12, -102, 24],
      [16, -100, 22],
    ];
    for (const [dx, dy, r] of blobs) out += kit.circ(x + dx * scale, groundY + dy * scale, r * scale, leaf);
    for (const [dx, dy, r] of blobs.slice(1, 3))
      out += kit.circ(x + dx * scale, groundY + (dy + 8) * scale, r * 0.7 * scale, leafDark, 'opacity="0.55"');
    return out;
  };

  kit.palm = (x, groundY, scale = 1, lean = 1) => {
    const topX = x + 26 * scale * lean;
    const topY = groundY - 118 * scale;
    let out = kit.path(
      `M ${round(x - 5 * scale)} ${round(groundY)} Q ${round(x + 8 * scale * lean)} ${round(groundY - 62 * scale)} ${round(topX)} ${round(topY)} ` +
        `L ${round(topX + 6 * scale)} ${round(topY + 4 * scale)} Q ${round(x + 14 * scale * lean)} ${round(groundY - 58 * scale)} ${round(x + 6 * scale)} ${round(groundY)} Z`,
      '#7a5230',
    );
    for (let i = 0; i < 7; i++) {
      const angle = Math.PI * (0.08 + i * 0.14);
      const endX = topX + Math.cos(angle) * 58 * scale * (i < 3.5 ? -1 : 1) * (0.7 + (i % 3) * 0.18);
      const endY = topY - Math.sin(angle) * 26 * scale + 20 * scale;
      out += `<path d="M ${round(topX)} ${round(topY)} Q ${round((topX + endX) / 2)} ${round(topY - 26 * scale)} ${round(endX)} ${round(endY)}" fill="none" stroke="#2e8b57" stroke-width="${round(4.5 * scale)}" stroke-linecap="round"/>`;
    }
    out += kit.circ(topX - 5 * scale, topY + 7 * scale, 5 * scale, '#8a6d3b');
    out += kit.circ(topX + 6 * scale, topY + 8 * scale, 5 * scale, '#77592c');
    return out;
  };

  kit.bush = (x, groundY, scale = 1, colour = '#2e7d4f', flowers = '#ff8fab') => {
    let out = '';
    for (const [dx, dy, r] of [
      [0, -12, 20],
      [-18, -7, 14],
      [18, -7, 15],
    ])
      out += kit.circ(x + dx * scale, groundY + dy * scale, r * scale, colour);
    const rand = seededRandom(Math.round(x * 7 + groundY));
    for (let i = 0; i < 9; i++)
      out += kit.circ(x + (rand() - 0.5) * 52 * scale, groundY - rand() * 24 * scale, 2.4 * scale, flowers);
    return out;
  };

  // --- people and animals --------------------------------------------------

  // One neighbour, drawn feet-up from (x, feetY). Hair, hat, dress, pose and
  // colours make each of the twelve named neighbours recognisable at a glance.
  kit.person = (x, feetY, h, opts = {}) => {
    const {
      skin = '#c68850',
      shirt = '#2a9d8f',
      pants = '#33526b',
      hair = '#2b2118',
      hairStyle = 'short', // short | bun | long | scarf | bald
      scarf = '#e76f51',
      hat = null, // cap | cone | brim
      hatColour = '#e9c46a',
      dress = null,
      pose = 'down', // down | wave | point | hold | carry
      flip = false,
      ribbon = null,
      apron = null,
    } = opts;
    const headR = h * 0.115;
    const headCy = feetY - h + headR;
    const shoulderY = feetY - h * 0.76;
    const hipY = feetY - h * 0.44;
    const half = h * 0.16;
    const dir = flip ? -1 : 1;
    let out = '';

    // Long hair falls behind the shoulders.
    if (hairStyle === 'long')
      out += kit.rect(x - headR * 1.05, headCy - headR * 0.4, headR * 2.1, h * 0.34, hair, headR);

    // Legs and shoes (a dress covers the hips, legs peek below the hem).
    const legTop = dress ? feetY - h * 0.2 : hipY;
    for (const side of [-1, 1]) {
      out += kit.line(x + side * half * 0.45, legTop, x + side * half * 0.55, feetY - 3, dress ? skin : pants, h * 0.075);
      out += kit.ell(x + side * half * 0.55 + dir * 3, feetY - 2, h * 0.055, h * 0.028, '#3a2c22');
    }

    // Torso: dress triangle or shirt trapezoid over trousers.
    if (dress) {
      out += kit.poly(
        [
          [x - half * 0.82, shoulderY],
          [x + half * 0.82, shoulderY],
          [x + half * 1.5, feetY - h * 0.16],
          [x - half * 1.5, feetY - h * 0.16],
        ],
        dress,
      );
      out += kit.rect(x - half * 0.86, hipY - 3, half * 1.72, 6, 'rgba(255,255,255,0.35)', 3);
    } else {
      out += kit.poly(
        [
          [x - half, shoulderY],
          [x + half, shoulderY],
          [x + half * 0.88, hipY + 4],
          [x - half * 0.88, hipY + 4],
        ],
        shirt,
      );
      if (apron)
        out += kit.poly(
          [
            [x - half * 0.62, shoulderY + h * 0.1],
            [x + half * 0.62, shoulderY + h * 0.1],
            [x + half * 0.78, hipY + h * 0.16],
            [x - half * 0.78, hipY + h * 0.16],
          ],
          apron,
        );
    }

    // Arms by pose.
    const armW = h * 0.062;
    const hand = (hx, hy) => kit.circ(hx, hy, h * 0.038, skin);
    const arm = (side, hx, hy) =>
      kit.line(x + side * half * 0.92, shoulderY + 4, hx, hy, dress || shirt, armW) + hand(hx, hy);
    if (pose === 'wave') {
      out += arm(-dir, x - dir * half * 1.35, hipY);
      out += arm(dir, x + dir * half * 1.5, shoulderY - h * 0.24);
    } else if (pose === 'point') {
      out += arm(-dir, x - dir * half * 1.3, hipY);
      out += arm(dir, x + dir * half * 2.1, shoulderY + h * 0.02);
    } else if (pose === 'hold') {
      out += arm(-1, x - half * 0.5, hipY + h * 0.04);
      out += arm(1, x + half * 0.5, hipY + h * 0.04);
    } else if (pose === 'carry') {
      out += arm(-1, x - half * 1.15, hipY - h * 0.05);
      out += arm(1, x + half * 1.15, hipY - h * 0.05);
    } else {
      out += arm(-1, x - half * 1.35, hipY + h * 0.03);
      out += arm(1, x + half * 1.35, hipY + h * 0.03);
    }

    // Head and face.
    out += kit.circ(x, headCy, headR, skin);
    const eyeY = headCy + headR * 0.05;
    out += kit.circ(x - headR * 0.36 + dir * 1.5, eyeY, headR * 0.09, '#26221f');
    out += kit.circ(x + headR * 0.36 + dir * 1.5, eyeY, headR * 0.09, '#26221f');
    out += `<path d="M ${round(x - headR * 0.3)} ${round(headCy + headR * 0.42)} Q ${round(x)} ${round(headCy + headR * 0.72)} ${round(x + headR * 0.3)} ${round(headCy + headR * 0.42)}" fill="none" stroke="#7c4a2d" stroke-width="${round(headR * 0.11)}" stroke-linecap="round"/>`;
    out += kit.circ(x - headR * 0.62, headCy + headR * 0.38, headR * 0.2, '#e8907c', 'opacity="0.55"');
    out += kit.circ(x + headR * 0.62, headCy + headR * 0.38, headR * 0.2, '#e8907c', 'opacity="0.55"');

    // Hair styles.
    if (hairStyle === 'short' || hairStyle === 'bun' || hairStyle === 'long') {
      out += kit.path(
        `M ${round(x - headR)} ${round(headCy + headR * 0.15)} A ${round(headR)} ${round(headR)} 0 0 1 ${round(x + headR)} ${round(headCy + headR * 0.15)} ` +
          `Q ${round(x)} ${round(headCy - headR * 0.55)} ${round(x - headR)} ${round(headCy + headR * 0.15)} Z`,
        hair,
      );
      if (hairStyle === 'bun') out += kit.circ(x, headCy - headR * 1.05, headR * 0.42, hair);
    } else if (hairStyle === 'scarf') {
      out += kit.path(
        `M ${round(x - headR * 1.12)} ${round(headCy + headR * 1.5)} L ${round(x - headR * 1.12)} ${round(headCy - headR * 0.2)} ` +
          `A ${round(headR * 1.12)} ${round(headR * 1.12)} 0 0 1 ${round(x + headR * 1.12)} ${round(headCy - headR * 0.2)} ` +
          `L ${round(x + headR * 1.12)} ${round(headCy + headR * 1.5)} Q ${round(x)} ${round(headCy + headR * 1.05)} ${round(x - headR * 1.12)} ${round(headCy + headR * 1.5)} Z`,
        scarf,
      );
      // Re-draw the face oval inside the scarf opening.
      out += kit.ell(x, headCy + headR * 0.18, headR * 0.78, headR * 0.92, skin);
      out += kit.circ(x - headR * 0.3, eyeY + headR * 0.12, headR * 0.09, '#26221f');
      out += kit.circ(x + headR * 0.3, eyeY + headR * 0.12, headR * 0.09, '#26221f');
      out += `<path d="M ${round(x - headR * 0.26)} ${round(headCy + headR * 0.52)} Q ${round(x)} ${round(headCy + headR * 0.8)} ${round(x + headR * 0.26)} ${round(headCy + headR * 0.52)}" fill="none" stroke="#7c4a2d" stroke-width="${round(headR * 0.11)}" stroke-linecap="round"/>`;
    }

    if (ribbon) {
      const rx = x + headR * 0.85;
      const ry = headCy - headR * 0.75;
      out += kit.poly(
        [
          [rx, ry],
          [rx + headR * 0.85, ry - headR * 0.45],
          [rx + headR * 0.85, ry + headR * 0.45],
        ],
        ribbon,
      );
      out += kit.poly(
        [
          [rx, ry],
          [rx - headR * 0.7, ry - headR * 0.5],
          [rx - headR * 0.55, ry + headR * 0.4],
        ],
        ribbon,
      );
      out += kit.circ(rx, ry, headR * 0.2, ribbon);
    }

    // Hats sit on top of hair.
    if (hat === 'cap') {
      out += kit.path(
        `M ${round(x - headR * 1.02)} ${round(headCy - headR * 0.25)} A ${round(headR * 1.02)} ${round(headR * 1.02)} 0 0 1 ${round(x + headR * 1.02)} ${round(headCy - headR * 0.25)} Z`,
        hatColour,
      );
      out += kit.ell(x + dir * headR * 1.25, headCy - headR * 0.22, headR * 0.75, headR * 0.2, hatColour);
    } else if (hat === 'cone') {
      out += kit.poly(
        [
          [x - headR * 1.9, headCy - headR * 0.35],
          [x, headCy - headR * 1.85],
          [x + headR * 1.9, headCy - headR * 0.35],
        ],
        hatColour,
      );
      out += kit.ell(x, headCy - headR * 0.35, headR * 1.9, headR * 0.3, hatColour);
    } else if (hat === 'brim') {
      out += kit.ell(x, headCy - headR * 0.45, headR * 1.75, headR * 0.34, hatColour);
      out += kit.path(
        `M ${round(x - headR * 0.95)} ${round(headCy - headR * 0.45)} A ${round(headR * 0.95)} ${round(headR * 1.05)} 0 0 1 ${round(x + headR * 0.95)} ${round(headCy - headR * 0.45)} Z`,
        hatColour,
      );
      out += kit.rect(x - headR * 0.95, headCy - headR * 0.62, headR * 1.9, headR * 0.3, 'rgba(0,0,0,0.25)');
    }
    return out;
  };

  kit.cat = (x, groundY, scale = 1, colour = '#e8913a', flip = false) => {
    const dir = flip ? -1 : 1;
    let out = `<path d="M ${round(x - dir * 16 * scale)} ${round(groundY - 8 * scale)} Q ${round(x - dir * 30 * scale)} ${round(groundY - 34 * scale)} ${round(x - dir * 22 * scale)} ${round(groundY - 44 * scale)}" fill="none" stroke="${colour}" stroke-width="${round(5 * scale)}" stroke-linecap="round"/>`;
    out += kit.ell(x, groundY - 11 * scale, 19 * scale, 11 * scale, colour);
    out += kit.circ(x + dir * 17 * scale, groundY - 20 * scale, 9.5 * scale, colour);
    for (const side of [-1, 1])
      out += kit.poly(
        [
          [x + dir * 17 * scale + side * 7 * scale, groundY - 26 * scale],
          [x + dir * 17 * scale + side * 3 * scale, groundY - 36 * scale],
          [x + dir * 17 * scale + side * 10 * scale, groundY - 33 * scale],
        ],
        colour,
      );
    out += kit.circ(x + dir * 20 * scale, groundY - 21 * scale, 1.6 * scale, '#26221f');
    for (const dx of [-11, 9]) out += kit.line(x + dx * scale, groundY - 8 * scale, x + dx * scale, groundY - 1, colour, 4.5 * scale);
    out += kit.line(x - 4 * scale, groundY - 21 * scale, x - 4 * scale, groundY - 13 * scale, 'rgba(0,0,0,0.22)', 3 * scale);
    out += kit.line(x + 4 * scale, groundY - 21 * scale, x + 4 * scale, groundY - 13 * scale, 'rgba(0,0,0,0.22)', 3 * scale);
    return out;
  };

  kit.dog = (x, groundY, scale = 1, colour = '#a9744f', collar = '#c0392b') => {
    let out = `<path d="M ${round(x - 20 * scale)} ${round(groundY - 26 * scale)} Q ${round(x - 34 * scale)} ${round(groundY - 42 * scale)} ${round(x - 28 * scale)} ${round(groundY - 50 * scale)}" fill="none" stroke="${colour}" stroke-width="${round(5 * scale)}" stroke-linecap="round"/>`;
    out += kit.ell(x, groundY - 24 * scale, 24 * scale, 14 * scale, colour);
    out += kit.circ(x + 24 * scale, groundY - 36 * scale, 12 * scale, colour);
    out += kit.ell(x + 34 * scale, groundY - 31 * scale, 8 * scale, 5.5 * scale, colour);
    out += kit.circ(x + 41 * scale, groundY - 33 * scale, 2.6 * scale, '#26221f');
    out += kit.ell(x + 19 * scale, groundY - 40 * scale, 5 * scale, 10 * scale, 'rgba(0,0,0,0.25)');
    out += kit.circ(x + 27 * scale, groundY - 39 * scale, 1.9 * scale, '#26221f');
    out += kit.line(x + 15 * scale, groundY - 30 * scale, x + 20 * scale, groundY - 22 * scale, collar, 4.5 * scale);
    for (const dx of [-16, -8, 12, 19])
      out += kit.line(x + dx * scale, groundY - 16 * scale, x + dx * scale, groundY - 1, colour, 5 * scale);
    return out;
  };

  kit.goat = (x, groundY, scale = 1, colour = '#f0ead8', bell = '#e9c46a') => {
    let out = kit.ell(x, groundY - 30 * scale, 27 * scale, 16 * scale, colour);
    out += kit.line(x + 22 * scale, groundY - 38 * scale, x + 34 * scale, groundY - 52 * scale, colour, 11 * scale);
    out += kit.ell(x + 39 * scale, groundY - 54 * scale, 11 * scale, 8 * scale, colour);
    out += `<path d="M ${round(x + 33 * scale)} ${round(groundY - 60 * scale)} Q ${round(x + 26 * scale)} ${round(groundY - 72 * scale)} ${round(x + 36 * scale)} ${round(groundY - 74 * scale)}" fill="none" stroke="#b8a888" stroke-width="${round(3.5 * scale)}" stroke-linecap="round"/>`;
    out += kit.ell(x + 31 * scale, groundY - 52 * scale, 7 * scale, 3.4 * scale, colour);
    out += kit.circ(x + 42 * scale, groundY - 56 * scale, 1.9 * scale, '#26221f');
    out += kit.poly(
      [
        [x + 44 * scale, groundY - 48 * scale],
        [x + 48 * scale, groundY - 48 * scale],
        [x + 46 * scale, groundY - 38 * scale],
      ],
      '#d8cfb4',
    );
    if (bell) out += kit.circ(x + 28 * scale, groundY - 40 * scale, 4.4 * scale, bell);
    for (const dx of [-18, -10, 14, 21])
      out += kit.line(x + dx * scale, groundY - 20 * scale, x + dx * scale, groundY - 1, colour, 5 * scale);
    out += kit.line(x - 26 * scale, groundY - 38 * scale, x - 34 * scale, groundY - 48 * scale, colour, 5 * scale);
    return out;
  };

  kit.pigeon = (x, groundY, scale = 1, colour = '#8d99ae') => {
    let out = kit.ell(x, groundY - 8 * scale, 11 * scale, 7.5 * scale, colour);
    out += kit.circ(x + 10 * scale, groundY - 15 * scale, 5 * scale, colour);
    out += kit.poly(
      [
        [x + 14 * scale, groundY - 15 * scale],
        [x + 20 * scale, groundY - 13.5 * scale],
        [x + 14 * scale, groundY - 12 * scale],
      ],
      '#e8913a',
    );
    out += kit.poly(
      [
        [x - 9 * scale, groundY - 10 * scale],
        [x - 20 * scale, groundY - 4 * scale],
        [x - 8 * scale, groundY - 3 * scale],
      ],
      'rgba(0,0,0,0.25)',
    );
    out += kit.circ(x + 11 * scale, groundY - 16 * scale, 1.2 * scale, '#26221f');
    out += kit.line(x, groundY - 3 * scale, x, groundY, '#c0392b', 1.8 * scale);
    return out;
  };

  // --- props ---------------------------------------------------------------

  kit.lantern = (x, y, r, colour, glow = true) => {
    let out = glow ? kit.circ(x, y, r * 2.2, colour, 'opacity="0.22"') : '';
    out += kit.ell(x, y, r * 0.82, r, colour);
    out += kit.ell(x, y, r * 0.45, r * 0.96, 'rgba(255,255,255,0.28)');
    out += kit.rect(x - r * 0.4, y - r - 3, r * 0.8, 5, '#7a3b1e', 2);
    out += kit.rect(x - r * 0.4, y + r - 1, r * 0.8, 5, '#7a3b1e', 2);
    out += kit.line(x, y + r + 4, x, y + r + 13, '#e9c46a', 2.4);
    out += kit.circ(x, y + r + 15, 2.6, '#e9c46a');
    return out;
  };

  // A sagging string of bulbs or lanterns between two anchor points.
  // `swapIndex`/`swapColour` recolour exactly one bulb (a classic difference).
  kit.stringLights = (x1, y1, x2, y2, count, colours, opts = {}) => {
    const { sag = 34, bulbR = 5, swapIndex = -1, swapColour = '#ffffff', skipIndex = -1 } = opts;
    const midX = (x1 + x2) / 2;
    const midY = Math.max(y1, y2) + sag;
    let out = `<path d="M ${round(x1)} ${round(y1)} Q ${round(midX)} ${round(midY)} ${round(x2)} ${round(y2)}" fill="none" stroke="rgba(20,16,12,0.55)" stroke-width="1.8"/>`;
    for (let i = 0; i < count; i++) {
      if (i === skipIndex) continue;
      const t = count === 1 ? 0.5 : i / (count - 1);
      const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
      const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2;
      const colour = i === swapIndex ? swapColour : colours[i % colours.length];
      out += kit.line(bx, by, bx, by + 6, 'rgba(20,16,12,0.6)', 1.6);
      out += kit.circ(bx, by + 6 + bulbR, bulbR * 2.1, colour, 'opacity="0.2"');
      out += kit.circ(bx, by + 6 + bulbR, bulbR, colour);
      out += kit.circ(bx - bulbR * 0.3, by + 6 + bulbR * 0.65, bulbR * 0.32, 'rgba(255,255,255,0.75)');
    }
    return out;
  };

  kit.bunting = (x1, y1, x2, y2, count, colours, opts = {}) => {
    const { sag = 30, swapIndex = -1, swapColour = '#ffffff' } = opts;
    const midX = (x1 + x2) / 2;
    const midY = Math.max(y1, y2) + sag;
    let out = `<path d="M ${round(x1)} ${round(y1)} Q ${round(midX)} ${round(midY)} ${round(x2)} ${round(y2)}" fill="none" stroke="rgba(20,16,12,0.5)" stroke-width="1.7"/>`;
    for (let i = 0; i < count; i++) {
      const t0 = i / count;
      const t1 = (i + 0.82) / count;
      const point = (t) => [
        (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2,
        (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * midY + t * t * y2,
      ];
      const [ax, ay] = point(t0);
      const [bx, by] = point(t1);
      const colour = i === swapIndex ? swapColour : colours[i % colours.length];
      out += kit.poly(
        [
          [ax, ay],
          [bx, by],
          [(ax + bx) / 2, Math.max(ay, by) + 19],
        ],
        colour,
      );
    }
    return out;
  };

  kit.lampPost = (x, groundY, h = 118, lit = true, colour = '#2f3e46') => {
    let out = kit.line(x, groundY, x, groundY - h, colour, 5);
    out += kit.rect(x - 9, groundY - 6, 18, 7, colour, 2);
    if (lit) out += kit.circ(x, groundY - h - 8, 26, '#ffd76a', 'opacity="0.3"');
    out += kit.poly(
      [
        [x - 11, groundY - h + 2],
        [x + 11, groundY - h + 2],
        [x + 7, groundY - h - 20],
        [x - 7, groundY - h - 20],
      ],
      lit ? '#ffe3a3' : '#5b6b73',
    );
    out += kit.poly(
      [
        [x - 14, groundY - h - 18],
        [x + 14, groundY - h - 18],
        [x, groundY - h - 30],
      ],
      colour,
    );
    return out;
  };

  kit.crate = (x, groundY, w, colour = '#a9744f', contents = null) => {
    const h = w * 0.62;
    let out = '';
    if (contents) {
      const rand = seededRandom(Math.round(x * 3 + groundY));
      for (let i = 0; i < 7; i++)
        out += kit.circ(x + 6 + rand() * (w - 12), groundY - h - 2 + rand() * 5, w * 0.11, contents);
    }
    out += kit.rect(x, groundY - h, w, h, colour, 3);
    out += kit.line(x, groundY - h * 0.55, x + w, groundY - h * 0.55, 'rgba(0,0,0,0.28)', 3);
    out += kit.line(x + 3, groundY - h + 3, x + w - 3, groundY - 3, 'rgba(0,0,0,0.18)', 3);
    out += kit.line(x + w - 3, groundY - h + 3, x + 3, groundY - 3, 'rgba(0,0,0,0.18)', 3);
    return out;
  };

  kit.barrel = (x, groundY, scale = 1, colour = '#8a5a33') => {
    const w = 34 * scale;
    const h = 46 * scale;
    let out = kit.path(
      `M ${round(x - w / 2)} ${round(groundY - h)} Q ${round(x - w * 0.62)} ${round(groundY - h / 2)} ${round(x - w / 2)} ${round(groundY)} ` +
        `L ${round(x + w / 2)} ${round(groundY)} Q ${round(x + w * 0.62)} ${round(groundY - h / 2)} ${round(x + w / 2)} ${round(groundY - h)} Z`,
      colour,
    );
    out += kit.ell(x, groundY - h, w / 2, 5 * scale, 'rgba(255,255,255,0.18)');
    for (const t of [0.22, 0.55, 0.86])
      out += kit.line(x - w * 0.56, groundY - h * t, x + w * 0.56, groundY - h * t, 'rgba(0,0,0,0.35)', 3.4 * scale);
    return out;
  };

  kit.pot = (x, groundY, scale = 1, colour = '#b5502f', plant = '#2e7d4f', flowers = '#ff8fab') => {
    let out = '';
    for (let i = 0; i < 6; i++) {
      const angle = -Math.PI / 2 + (i - 2.5) * 0.42;
      const endX = x + Math.cos(angle) * 30 * scale;
      const endY = groundY - 26 * scale + Math.sin(angle) * 30 * scale;
      out += `<path d="M ${round(x)} ${round(groundY - 24 * scale)} Q ${round(x + Math.cos(angle) * 16 * scale)} ${round(groundY - 40 * scale)} ${round(endX)} ${round(endY)}" fill="none" stroke="${plant}" stroke-width="${round(4 * scale)}" stroke-linecap="round"/>`;
      if (flowers) out += kit.circ(endX, endY, 4.2 * scale, flowers);
    }
    out += kit.poly(
      [
        [x - 17 * scale, groundY - 28 * scale],
        [x + 17 * scale, groundY - 28 * scale],
        [x + 12 * scale, groundY],
        [x - 12 * scale, groundY],
      ],
      colour,
    );
    out += kit.rect(x - 19 * scale, groundY - 33 * scale, 38 * scale, 8 * scale, colour, 3);
    return out;
  };

  kit.bench = (x, groundY, w = 92, colour = '#7a5230') => {
    let out = '';
    for (const dy of [-34, -24]) out += kit.rect(x, groundY + dy, w, 6, colour, 3);
    out += kit.rect(x - 3, groundY - 16, w + 6, 7, colour, 3);
    for (const dx of [8, w - 14]) out += kit.rect(x + dx, groundY - 36, 6, 36, '#3a2c22', 2);
    return out;
  };

  kit.bicycle = (x, groundY, scale = 1, frame = '#c0392b', basketFlowers = '#ff8fab') => {
    const wheelR = 21 * scale;
    const rearX = x - 34 * scale;
    const frontX = x + 36 * scale;
    const wheelY = groundY - wheelR;
    let out = '';
    for (const wx of [rearX, frontX]) {
      out += `<circle cx="${round(wx)}" cy="${round(wheelY)}" r="${round(wheelR)}" fill="none" stroke="#26221f" stroke-width="${round(3.4 * scale)}"/>`;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4;
        out += kit.line(
          wx - Math.cos(a) * wheelR,
          wheelY - Math.sin(a) * wheelR,
          wx + Math.cos(a) * wheelR,
          wheelY + Math.sin(a) * wheelR,
          'rgba(38,34,31,0.45)',
          1.4 * scale,
        );
      }
    }
    const seatX = x - 12 * scale;
    const seatY = groundY - 58 * scale;
    const barX = x + 26 * scale;
    const barY = groundY - 60 * scale;
    const crankX = x + 2 * scale;
    const crankY = groundY - 26 * scale;
    out += kit.line(rearX, wheelY, seatX, seatY, frame, 4 * scale);
    out += kit.line(seatX, seatY, barX, barY, frame, 4 * scale);
    out += kit.line(barX, barY, frontX, wheelY, frame, 4 * scale);
    out += kit.line(seatX, seatY, crankX, crankY, frame, 4 * scale);
    out += kit.line(crankX, crankY, barX, barY, frame, 4 * scale);
    out += kit.line(rearX, wheelY, crankX, crankY, frame, 3.4 * scale);
    out += kit.line(seatX - 11 * scale, seatY - 3 * scale, seatX + 9 * scale, seatY - 3 * scale, '#3a2c22', 5 * scale);
    out += kit.line(barX, barY, barX + 4 * scale, barY - 10 * scale, '#3a2c22', 3.6 * scale);
    out += kit.line(barX - 6 * scale, barY - 11 * scale, barX + 13 * scale, barY - 11 * scale, '#3a2c22', 3.6 * scale);
    if (basketFlowers) {
      out += kit.poly(
        [
          [frontX + 2 * scale, groundY - 62 * scale],
          [frontX + 26 * scale, groundY - 62 * scale],
          [frontX + 21 * scale, groundY - 42 * scale],
          [frontX + 6 * scale, groundY - 42 * scale],
        ],
        '#a9744f',
      );
      const rand = seededRandom(77);
      for (let i = 0; i < 6; i++)
        out += kit.circ(frontX + (5 + rand() * 18) * scale, groundY - (63 + rand() * 7) * scale, 4.4 * scale, basketFlowers);
    }
    return out;
  };

  kit.umbrella = (x, topY, r, colour, stripe = 'rgba(255,255,255,0.35)') => {
    let out = kit.path(
      `M ${round(x - r)} ${round(topY + r * 0.42)} A ${round(r)} ${round(r * 0.78)} 0 0 1 ${round(x + r)} ${round(topY + r * 0.42)} ` +
        `Q ${round(x + r * 0.66)} ${round(topY + r * 0.2)} ${round(x + r * 0.33)} ${round(topY + r * 0.42)} ` +
        `Q ${round(x)} ${round(topY + r * 0.2)} ${round(x - r * 0.33)} ${round(topY + r * 0.42)} ` +
        `Q ${round(x - r * 0.66)} ${round(topY + r * 0.2)} ${round(x - r)} ${round(topY + r * 0.42)} Z`,
      colour,
    );
    out += kit.path(
      `M ${round(x - r * 0.33)} ${round(topY + r * 0.42)} A ${round(r)} ${round(r * 0.78)} 0 0 1 ${round(x + r * 0.33)} ${round(topY + r * 0.42)} ` +
        `Q ${round(x)} ${round(topY + r * 0.2)} ${round(x - r * 0.33)} ${round(topY + r * 0.42)} Z`,
      stripe,
    );
    out += kit.line(x, topY - 6, x, topY + r * 0.42, '#3a2c22', 3);
    return out;
  };

  kit.kite = (x, y, scale = 1, colourA = '#e63946', colourB = '#ffd76a', tailBows = 4, bowColour = '#2a9d8f') => {
    let out = kit.poly(
      [
        [x, y - 34 * scale],
        [x + 26 * scale, y],
        [x, y + 42 * scale],
        [x - 26 * scale, y],
      ],
      colourA,
    );
    out += kit.poly(
      [
        [x, y - 34 * scale],
        [x + 26 * scale, y],
        [x, y],
      ],
      colourB,
    );
    out += kit.poly(
      [
        [x, y + 42 * scale],
        [x - 26 * scale, y],
        [x, y],
      ],
      'rgba(0,0,0,0.18)',
    );
    // Wavy tail with bows; the bow count is a favourite difference.
    let tail = `M ${round(x)} ${round(y + 42 * scale)}`;
    for (let i = 1; i <= 4; i++)
      tail += ` Q ${round(x + (i % 2 ? -16 : 16) * scale)} ${round(y + (42 + i * 22 - 11) * scale)} ${round(x)} ${round(y + (42 + i * 22) * scale)}`;
    out += `<path d="${tail}" fill="none" stroke="#3a2c22" stroke-width="${round(1.8 * scale)}"/>`;
    for (let i = 0; i < tailBows; i++) {
      const by = y + (58 + i * 24) * scale;
      const bx = x + (i % 2 ? 9 : -9) * scale;
      out += kit.poly(
        [
          [bx, by],
          [bx - 9 * scale, by - 5 * scale],
          [bx - 9 * scale, by + 5 * scale],
        ],
        bowColour,
      );
      out += kit.poly(
        [
          [bx, by],
          [bx + 9 * scale, by - 5 * scale],
          [bx + 9 * scale, by + 5 * scale],
        ],
        bowColour,
      );
    }
    return out;
  };

  // --- water and ground texture --------------------------------------------

  kit.waterSparkles = (seed, yTop, yBottom, count, colour = '#ffffff') => {
    const rand = seededRandom(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = rand() * PANEL_W;
      const y = yTop + rand() * (yBottom - yTop);
      const len = 7 + rand() * 22 * ((y - yTop) / (yBottom - yTop) + 0.3);
      out += kit.line(x - len / 2, y, x + len / 2, y, colour, 2, `opacity="${round(0.14 + rand() * 0.4)}"`);
    }
    return out;
  };

  kit.groundSpeckle = (seed, yTop, count, colour = 'rgba(0,0,0,0.16)') => {
    const rand = seededRandom(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = rand() * PANEL_W;
      const y = yTop + rand() * (PANEL_H - yTop);
      out += kit.ell(x, y, 3 + rand() * 9, 1.6 + rand() * 2.6, colour);
    }
    return out;
  };

  kit.rain = (seed, count, colour = 'rgba(210,230,245,0.55)') => {
    const rand = seededRandom(seed);
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = rand() * (PANEL_W + 60) - 30;
      const y = rand() * PANEL_H;
      const len = 13 + rand() * 12;
      out += kit.line(x, y, x - len * 0.28, y + len, colour, 1.7);
    }
    return out;
  };

  // Wrap a scene body in a complete, self-contained SVG picture.
  kit.picture = (body, label) =>
    `<svg viewBox="0 0 ${PANEL_W} ${PANEL_H}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">` +
    `<defs>${defs.join('')}</defs>${body}</svg>`;

  return kit;
}
