// scenes-festival.js — the two hardest pictures: the lantern festival at
// Candi Sari (scene 5, 11 differences) and a rainy old-town alley
// (scene 6, 12 differences). One drawing paints both panels; the `alt` set
// switches the named differences on in the changed panel.

export const templeFestival = {
  id: 'festival',
  number: 5,
  name: 'Festival Lampion Candi Sari',
  place: 'Temple festival · 18.21',
  neighbours: ['Dewi the dancer', 'Larasati', 'the 7 bells'],
  accent: '#e76f8a',
  diffs: [
    { id: 'festival-banner', name: 'the number on the festival banner', x: 300, y: 99, r: 36 },
    { id: 'middle-lantern', name: 'the middle lantern over the plaza', x: 300, y: 176, r: 32 },
    { id: 'bunting-flag', name: 'one flag on the bunting', x: 142, y: 224, r: 30 },
    { id: 'temple-bell', name: 'the bell over the temple door', x: 300, y: 316, r: 30 },
    { id: 'roof-peacock', name: 'the peacock on the temple roof', x: 412, y: 258, r: 32 },
    { id: 'offering-top', name: 'the top fruit on the offering tower', x: 52, y: 348, r: 30 },
    { id: 'child-mask', name: "the mask in the child's hand", x: 134, y: 382, r: 30 },
    { id: 'dewi-fan', name: "Dewi's dance fan", x: 242, y: 364, r: 34 },
    { id: 'larasati-hat', name: "Larasati's drummer hat", x: 356, y: 364, r: 30 },
    { id: 'great-gong', name: 'the great gong of the gamelan', x: 482, y: 384, r: 38 },
    { id: 'incense-smoke', name: 'the incense smoke over the bowls', x: 300, y: 402, r: 30 },
  ],
  draw(kit, alt) {
    const A = (id) => alt.has(id);
    let s = kit.sky([
      [0, '#33265a'],
      [0.4, '#8e3d6e'],
      [0.68, '#e76f8a'],
      [0.85, '#f49a6b'],
      [1, '#ffb37a'],
    ]);
    s += kit.stars(83, 46, 110);
    s += kit.sun(300, 238, 56, '#ffd9a0', '#ff9e7a');
    s += kit.cloud(96, 70, 0.8, '#a85d8a', 0.6);
    s += kit.cloud(492, 58, 0.7, '#a85d8a', 0.55);
    s += kit.gull(150, 120, 0.9, '#33265a');
    s += kit.gull(452, 112, 0.8, '#33265a');

    // Banner strung between two poles over the plaza.
    s += kit.line(226, 128, 226, 84, '#3a2c22', 4);
    s += kit.line(374, 128, 374, 84, '#3a2c22', 4);
    s += kit.sign(232, 84, 136, 31, A('festival-banner') ? '1 LONCENG' : '7 LONCENG', '#6e1f2e', '#ffd76a', 19);

    // The tiered temple, stone-dark against the sunset, gold trim on each roof.
    const tier = (cx, baseY, w, h) => {
      let t = kit.rect(cx - w / 2, baseY - h, w, h, '#4a3550');
      t += kit.poly(
        [
          [cx - w / 2 - 16, baseY - h + 4],
          [cx - w * 0.28, baseY - h - 24],
          [cx + w * 0.28, baseY - h - 24],
          [cx + w / 2 + 16, baseY - h + 4],
        ],
        '#38263f',
      );
      t += kit.line(cx - w / 2 - 16, baseY - h + 4, cx + w / 2 + 16, baseY - h + 4, '#e9c46a', 3);
      for (let i = 0; i < Math.floor(w / 34); i++)
        t += kit.rect(cx - w / 2 + 14 + i * 34, baseY - h + 12, 13, h - 22, 'rgba(255,205,110,0.5)', 4);
      return t;
    };
    s += kit.rect(176, 352, 248, 16, '#5d4459');
    s += tier(300, 354, 224, 58);
    s += tier(300, 300, 168, 50);
    s += tier(300, 254, 116, 44);
    s += tier(300, 214, 70, 38);
    s += kit.poly(
      [
        [288, 176],
        [312, 176],
        [300, 138],
      ],
      '#38263f',
    );
    s += kit.circ(300, 134, 5, '#e9c46a');
    // A lit doorway in the base tier, the festival bell hung over it.
    s += kit.path('M 272 354 L 272 312 A 28 28 0 0 1 328 312 L 328 354 Z', '#241a30');
    s += kit.path('M 280 354 L 280 316 A 20 20 0 0 1 320 316 L 320 354 Z', '#ffb37a');
    s += kit.path('M 288 354 L 288 322 A 12 12 0 0 1 312 322 L 312 354 Z', '#ffe3a3');
    if (!A('temple-bell')) {
      s += kit.line(300, 288, 300, 298, '#7a5230', 3);
      s += kit.path('M 290 320 Q 290 300 300 298 Q 310 300 310 320 L 314 325 L 286 325 Z', '#e9c46a');
      s += kit.circ(300, 328, 3.6, '#c9973f');
    }
    // Entrance steps with guardian statues.
    for (let i = 0; i < 4; i++) s += kit.rect(268 - i * 8, 354 + i * 9, 64 + i * 16, 9, i % 2 ? '#5d4459' : '#6e5268');
    for (const gx of [238, 362]) {
      s += kit.rect(gx - 11, 330, 22, 34, '#4a3550', 5);
      s += kit.circ(gx, 320, 11, '#4a3550');
      s += kit.poly(
        [
          [gx - 12, 314],
          [gx, 296],
          [gx + 12, 314],
        ],
        '#38263f',
      );
      s += kit.circ(gx - 4, 320, 1.9, '#ffd76a');
      s += kit.circ(gx + 4, 320, 1.9, '#ffd76a');
    }

    // The peacock showing off on the second roof.
    if (!A('roof-peacock')) {
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * 0.34;
        const ex = 424 + Math.cos(a) * 34;
        const ey = 272 + Math.sin(a) * 34;
        s += kit.line(424, 272, ex, ey, '#1d7a6e', 3.4);
        s += kit.circ(ex, ey, 5.5, '#2a9d8f');
        s += kit.circ(ex, ey, 2.6, '#2646a8');
      }
      s += kit.ell(416, 274, 13, 8, '#1d5fb8');
      s += kit.line(406, 270, 398, 254, '#1d5fb8', 5);
      s += kit.circ(397, 251, 5, '#1d5fb8');
      s += kit.line(397, 247, 397, 238, '#1d5fb8', 2);
      s += kit.circ(397, 236, 2.6, '#2a9d8f');
    }

    // Banyan trees framing the plaza, lanterns in their branches.
    s += kit.tree(54, 392, 1.5, '#1f5c39', '#173f27');
    s += kit.tree(548, 392, 1.5, '#1f5c39', '#173f27');
    for (const [lx, ly, lc] of [
      [30, 268, '#e63946'],
      [84, 248, '#ffb84d'],
      [516, 248, '#2a9d8f'],
      [570, 268, '#ff8fab'],
    ]) {
      s += kit.line(lx, ly - 34, lx, ly - 12, 'rgba(20,16,12,0.6)', 1.8);
      s += kit.lantern(lx, ly, 12, lc);
    }
    s += kit.bunting(92, 196, 216, 228, 8, ['#e63946', '#ffd76a', '#2a9d8f', '#ff8fab'], {
      sag: 24,
      swapIndex: A('bunting-flag') ? 3 : -1,
      swapColour: '#f4f1de',
    });
    s += kit.bunting(384, 228, 508, 196, 8, ['#2a9d8f', '#ff8fab', '#ffd76a', '#e63946'], { sag: 24 });

    // A swag of seven lanterns over the plaza; the middle one can vanish.
    const swagColours = ['#e63946', '#ffb84d', '#2a9d8f', '#ff8fab', '#ffd76a', '#e76f51', '#7fd1c8'];
    s += `<path d="M 96 138 Q 300 196 504 138" fill="none" stroke="rgba(20,16,12,0.55)" stroke-width="1.8"/>`;
    for (let i = 0; i < 7; i++) {
      if (i === 3 && A('middle-lantern')) continue;
      const t = i / 6;
      const lx = (1 - t) * (1 - t) * 96 + 2 * (1 - t) * t * 300 + t * t * 504;
      const ly = (1 - t) * (1 - t) * 138 + 2 * (1 - t) * t * 196 + t * t * 138;
      s += kit.line(lx, ly, lx, ly + 10, 'rgba(20,16,12,0.6)', 1.7);
      s += kit.lantern(lx, ly + 24, 13, swagColours[i]);
    }

    // Plaza stones and scattered petals.
    s += kit.rect(0, 390, 600, 60, '#6e4a4a');
    s += kit.rect(0, 390, 600, 7, '#82565a');
    for (let x = 40; x < 600; x += 76) s += kit.line(x, 398, x - 14, 450, 'rgba(0,0,0,0.18)', 2.4);
    s += kit.groundSpeckle(91, 400, 44, 'rgba(255,183,197,0.35)');

    // The offering tower: fruit stacked higher than the child's head.
    s += kit.poly(
      [
        [24, 446],
        [80, 446],
        [70, 420],
        [34, 420],
      ],
      '#a9744f',
    );
    const towerRows = [
      [420, 5, '#f4842c'],
      [402, 4, '#e63946'],
      [386, 3, '#ffd76a'],
      [371, 2, '#7fb069'],
    ];
    for (const [ry, count, colour] of towerRows)
      for (let i = 0; i < count; i++) s += kit.circ(52 + (i - (count - 1) / 2) * 16, ry - 8, 8.5, colour);
    if (!A('offering-top')) {
      s += kit.circ(52, 348, 9, '#8e44ad');
      s += kit.line(52, 340, 56, 330, '#2e7d4f', 3);
      s += kit.ell(60, 330, 7, 3.6, '#2e7d4f');
    }

    // A child holding a festival mask up beside her face.
    s += kit.person(104, 446, 74, { dress: '#e76f51', hairStyle: 'bun', pose: 'point' });
    s += kit.line(126, 410, 134, 394, '#7a5230', 3);
    s += kit.ell(134, 380, 15, 19, A('child-mask') ? '#2a9d8f' : '#e63946');
    s += kit.circ(128, 376, 3, '#fdf3d8');
    s += kit.circ(140, 376, 3, '#fdf3d8');
    s += kit.path('M 126 390 Q 134 397 142 390', 'none', 'stroke="#fdf3d8" stroke-width="2.6" fill="none" stroke-linecap="round"');
    s += kit.circ(134, 366, 4, '#ffd76a');

    // Dewi dances with a fan; its colour is the difference.
    s += kit.person(196, 446, 96, {
      dress: '#1d7a8c',
      hairStyle: 'bun',
      ribbon: '#ffd76a',
      pose: 'point',
    });
    s += kit.rect(182, 398, 28, 8, '#e9c46a', 3);
    const fanColour = A('dewi-fan') ? '#8e44ad' : '#e63946';
    s += kit.path('M 224 388 A 38 38 0 0 1 268 348 L 232 374 Z', fanColour);
    for (let i = 0; i < 5; i++) {
      const a = -0.3 - i * 0.32;
      s += kit.line(232, 374, 232 + Math.cos(a) * 37, 374 + Math.sin(a) * 37, 'rgba(255,255,255,0.55)', 2);
    }
    s += kit.circ(232, 374, 4, '#7a3b1e');

    // Incense bowls at the foot of the steps.
    for (const bx of [282, 300, 318]) {
      s += kit.poly(
        [
          [bx - 9, 434],
          [bx + 9, 434],
          [bx + 5, 446],
          [bx - 5, 446],
        ],
        '#8a5a33',
      );
      s += kit.circ(bx, 432, 3.4, '#ff8c42');
    }
    if (!A('incense-smoke'))
      for (const [sx, sy, sr] of [
        [300, 416, 7],
        [308, 400, 9],
        [320, 382, 12],
      ])
        s += kit.circ(sx, sy, sr, '#f2e6f2', 'opacity="0.5"');

    // Larasati at the drums, and the great gong in its carved frame.
    s += kit.person(356, 446, 92, {
      shirt: '#8e2f45',
      pants: '#4a2c3a',
      hairStyle: 'bun',
      hat: A('larasati-hat') ? null : 'brim',
      hatColour: '#e9c46a',
      pose: 'hold',
    });
    s += kit.ell(356, 430, 26, 16, '#9c4a2f');
    s += kit.ell(356, 418, 26, 8, '#f6e3ba');
    s += kit.line(338, 402, 348, 416, '#7a5230', 3.4);
    s += kit.line(374, 402, 364, 416, '#7a5230', 3.4);
    s += kit.rect(438, 330, 9, 116, '#6e1f2e');
    s += kit.rect(518, 330, 9, 116, '#6e1f2e');
    s += kit.rect(432, 322, 102, 13, '#8e2f45', 4);
    for (let i = 0; i < 6; i++) s += kit.circ(444 + i * 16, 328, 3.6, '#ffd76a');
    const gongColour = A('great-gong') ? '#b8c4cc' : '#d9a441';
    s += kit.circ(482, 384, 37, gongColour);
    s += kit.circ(482, 384, 28, 'rgba(0,0,0,0.14)');
    s += kit.circ(482, 384, 11, gongColour);
    s += kit.circ(478, 380, 4, 'rgba(255,255,255,0.6)');
    s += kit.rect(420, 428, 76, 18, '#6e1f2e', 4);
    for (let i = 0; i < 6; i++) s += kit.rect(426 + i * 12, 431, 9, 6, '#e9c46a', 2);
    s += kit.pot(150, 448, 0.85, '#264653', '#2e7d4f', '#ffd76a');
    s += kit.pot(556, 448, 0.9, '#b5502f', '#2e7d4f', '#ff8fab');
    return s;
  },
};

export const rainyAlley = {
  id: 'alley',
  number: 6,
  name: 'Gang Hujan Kota Lama',
  place: 'Rainy old-town alley · 16.40',
  neighbours: ['Raka', 'Mbak Tini', 'Pak Wiryo'],
  accent: '#7fb8d9',
  diffs: [
    { id: 'washing-shirt', name: 'the shirt on the washing line', x: 300, y: 122, r: 32 },
    { id: 'toko-sign', name: 'the number on the TOKO sign', x: 479, y: 164, r: 34 },
    { id: 'shutter-colour', name: 'the shutters on the corner window', x: 52, y: 182, r: 32 },
    { id: 'hanging-plant', name: 'the hanging plant by the blue door', x: 558, y: 242, r: 32 },
    { id: 'window-cat', name: 'the cat in the upstairs window', x: 128, y: 258, r: 30 },
    { id: 'door-number', name: 'the number beside the arch door', x: 247, y: 317, r: 28 },
    { id: 'alley-lamp', name: 'the lamp halfway down the alley', x: 176, y: 316, r: 32 },
    { id: 'tini-umbrella', name: "Mbak Tini's umbrella", x: 356, y: 328, r: 40 },
    { id: 'awning-stripe', name: 'one stripe on the shop awning', x: 88, y: 344, r: 32 },
    { id: 'raka-hood', name: "the hood of Raka's raincoat", x: 238, y: 376, r: 30 },
    { id: 'bicycle-basket', name: "the flowers in Pak Wiryo's bicycle basket", x: 522, y: 388, r: 32 },
    { id: 'paper-boat', name: 'the paper boat in the puddle', x: 300, y: 426, r: 30 },
  ],
  draw(kit, alt) {
    const A = (id) => alt.has(id);
    let s = kit.sky([
      [0, '#5d7d99'],
      [0.5, '#8aa5b8'],
      [1, '#b8c8cc'],
    ]);
    s += kit.cloud(120, 48, 1, '#6e8aa3', 0.85);
    s += kit.cloud(430, 36, 0.9, '#7d99b0', 0.85);
    s += kit.cloud(300, 78, 0.75, '#93aebf', 0.8);

    // Washing strung between the rooftops, still out in the rain.
    s += kit.line(176, 104, 424, 94, 'rgba(38,34,31,0.65)', 2);
    const washing = [
      { x: 216, colour: '#fdf3d8', w: 34 },
      { x: 272, colour: A('washing-shirt') ? '#e63946' : '#2a9d8f', w: 40 },
      { x: 336, colour: '#ffd76a', w: 32 },
      { x: 384, colour: '#ff8fab', w: 28 },
    ];
    for (const item of washing) {
      const topY = 104 - (item.x - 176) * (10 / 248) + 8;
      s += kit.poly(
        [
          [item.x - item.w / 2, topY],
          [item.x - item.w / 2 - 8, topY + 14],
          [item.x - item.w / 4, topY + 18],
          [item.x - item.w / 4, topY + 40],
          [item.x + item.w / 4, topY + 40],
          [item.x + item.w / 4, topY + 18],
          [item.x + item.w / 2 + 8, topY + 14],
          [item.x + item.w / 2, topY],
        ],
        item.colour,
      );
      s += kit.rect(item.x - item.w / 2 + 3, topY - 5, 4, 8, '#e9c46a');
      s += kit.rect(item.x + item.w / 2 - 7, topY - 5, 4, 8, '#e9c46a');
    }

    // The archway house closing the end of the alley.
    s += kit.rect(206, 168, 188, 204, '#e8dcc0');
    s += kit.poly(
      [
        [196, 172],
        [300, 128],
        [404, 172],
      ],
      '#7a4a3a',
    );
    s += kit.circ(300, 196, 17, '#264653');
    s += kit.circ(300, 196, 13, '#bfe0ea');
    s += kit.line(287, 196, 313, 196, '#264653', 3);
    s += kit.line(300, 183, 300, 209, '#264653', 3);
    s += kit.sign(240, 222, 120, 24, 'KOTA LAMA', '#264653', '#ffe9bd', 16);
    s += kit.path('M 268 372 L 268 296 A 32 32 0 0 1 332 296 L 332 372 Z', '#3a2c22');
    s += kit.path('M 276 372 L 276 300 A 24 24 0 0 1 324 300 L 324 372 Z', '#5d4030');
    s += kit.line(300, 278, 300, 372, '#3a2c22', 3.4);
    s += kit.circ(292, 332, 3.4, '#ffd76a');
    s += kit.circ(308, 332, 3.4, '#ffd76a');
    s += kit.sign(232, 306, 31, 23, A('door-number') ? '11' : '17', '#264653', '#fdf3d8', 15);
    for (const wx of [224, 348]) s += kit.windowPane(wx, 262, 26, 38, true, '#5d4030');
    s += kit.pot(228, 374, 0.8, '#b5502f', '#2e7d4f', '#ff8fab');
    s += kit.pot(374, 374, 0.8, '#264653', '#2e7d4f', '#ffd76a');

    // Left shophouse: shuttered windows, a cat upstairs, striped awning.
    s += kit.rect(0, 92, 178, 310, '#d9c7a7');
    s += kit.rect(-4, 82, 186, 14, '#7a4a3a', 3);
    s += kit.rect(0, 92, 178, 8, 'rgba(0,0,0,0.12)');
    const shutterWindow = (x, y, shutter) => {
      let w = kit.rect(x - 15, y, 13, 46, shutter, 2);
      w += kit.rect(x + 28, y, 13, 46, shutter, 2);
      for (let i = 0; i < 5; i++) {
        w += kit.line(x - 13, y + 7 + i * 9, x - 4, y + 7 + i * 9, 'rgba(0,0,0,0.25)', 2.2);
        w += kit.line(x + 30, y + 7 + i * 9, x + 39, y + 7 + i * 9, 'rgba(0,0,0,0.25)', 2.2);
      }
      w += kit.windowPane(x, y, 26, 46, false, '#5d4030');
      return w;
    };
    s += shutterWindow(38, 158, A('shutter-colour') ? '#c0392b' : '#1d7a8c');
    s += shutterWindow(112, 158, '#1d7a8c');
    s += shutterWindow(38, 234, '#1d7a8c');
    // Upstairs window with the cat watching the rain.
    s += kit.windowPane(112, 234, 32, 48, true, '#5d4030');
    if (!A('window-cat')) {
      s += kit.ell(128, 272, 11, 9, '#3a3a44');
      s += kit.circ(128, 258, 8, '#3a3a44');
      s += kit.poly(
        [
          [121, 252],
          [123, 243],
          [127, 251],
        ],
        '#3a3a44',
      );
      s += kit.poly(
        [
          [129, 251],
          [133, 243],
          [135, 252],
        ],
        '#3a3a44',
      );
      s += kit.circ(125, 258, 1.5, '#ffd76a');
      s += kit.circ(131, 258, 1.5, '#ffd76a');
    }
    // Shopfront and its striped awning; one stripe changes colour.
    s += kit.rect(14, 356, 150, 46, '#8a6a4a');
    s += kit.rect(24, 364, 56, 38, '#bfe0ea', 3);
    s += kit.rect(94, 364, 56, 38, '#a8ccd8', 3);
    for (let i = 0; i < 7; i++) {
      const x0 = 8 + i * 23.4;
      const colour = i === 3 && A('awning-stripe') ? '#2a9d8f' : i % 2 ? '#fdf3d8' : '#c0392b';
      s += kit.poly(
        [
          [x0, 326],
          [x0 + 23.4, 326],
          [x0 + 27, 356],
          [x0 - 3.6, 356],
        ],
        colour,
      );
    }
    s += kit.sign(40, 302, 98, 22, 'KOPI TUBRUK', '#264653', '#ffe9bd', 13.5);

    // Right shophouse: blue door, TOKO sign, hanging plant.
    s += kit.rect(422, 92, 178, 310, '#c9d6d0');
    s += kit.rect(418, 82, 186, 14, '#4a5d6e', 3);
    s += kit.rect(422, 92, 178, 8, 'rgba(0,0,0,0.12)');
    s += kit.sign(440, 150, 78, 28, A('toko-sign') ? 'TOKO 89' : 'TOKO 88', '#6e1f2e', '#ffd76a', 17);
    s += shutterWindow(452, 206, '#7b4a9e');
    s += shutterWindow(536, 128, '#7b4a9e');
    s += kit.rect(540, 300, 46, 102, '#1d5fb8', 4);
    s += kit.rect(548, 312, 30, 34, '#174a8f', 3);
    s += kit.rect(548, 356, 30, 34, '#174a8f', 3);
    s += kit.circ(578, 354, 3.4, '#ffd76a');
    s += kit.rect(436, 316, 84, 86, '#9db8b0');
    s += kit.rect(446, 326, 64, 52, '#bfe0ea', 3);
    for (let i = 0; i < 4; i++) s += kit.circ(458 + i * 15, 342, 6.5, ['#e63946', '#ffd76a', '#2a9d8f', '#ff8fab'][i]);
    if (!A('hanging-plant')) {
      s += kit.line(558, 206, 558, 228, '#3a2c22', 2.6);
      s += kit.poly(
        [
          [542, 228],
          [574, 228],
          [566, 252],
          [550, 252],
        ],
        '#b5502f',
      );
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i - 2.5) * 0.5;
        s += kit.line(558, 230, 558 + Math.cos(a) * 26, 230 + Math.sin(a) * 26 - 6, '#2e7d4f', 3.6);
        s += kit.circ(558 + Math.cos(a) * 26, 224 + Math.sin(a) * 26, 4, '#3f9e63');
      }
    }

    // Wet cobbles, puddles holding the sky and the lamplight.
    s += kit.rect(0, 400, 600, 50, '#5d6e7d');
    s += kit.rect(0, 400, 600, 6, '#4c5b69');
    for (let x = 24; x < 600; x += 52) s += kit.line(x, 408, x - 10, 450, 'rgba(0,0,0,0.16)', 2.4);
    s += kit.ell(120, 432, 62, 10, 'rgba(190,220,235,0.5)');
    s += kit.ell(300, 430, 74, 11, 'rgba(190,220,235,0.55)');
    s += kit.ell(486, 434, 66, 10, 'rgba(190,220,235,0.5)');
    s += kit.ell(176, 436, 26, 5, 'rgba(255,215,106,0.45)');
    for (const [rx, ry] of [
      [84, 428],
      [160, 440],
      [258, 422],
      [352, 438],
      [438, 426],
      [540, 442],
    ]) {
      s += `<ellipse cx="${rx}" cy="${ry}" rx="9" ry="2.8" fill="none" stroke="rgba(230,245,250,0.65)" stroke-width="1.6"/>`;
      s += `<ellipse cx="${rx}" cy="${ry}" rx="4.5" ry="1.5" fill="none" stroke="rgba(230,245,250,0.65)" stroke-width="1.4"/>`;
    }
    // Raka's paper boat, sailing the middle puddle.
    if (!A('paper-boat')) {
      s += kit.poly(
        [
          [282, 428],
          [318, 428],
          [308, 438],
          [292, 438],
        ],
        '#fdf6e0',
      );
      s += kit.poly(
        [
          [300, 428],
          [300, 408],
          [314, 428],
        ],
        '#ffffff',
      );
      s += kit.poly(
        [
          [300, 428],
          [300, 412],
          [288, 428],
        ],
        '#e8dcc0',
      );
    }

    s += kit.lampPost(176, 446, 118, !A('alley-lamp'));
    s += kit.crate(36, 446, 42, '#a9744f', '#f4842c');
    s += kit.barrel(404, 446, 0.85, '#5d6e7d');

    // Raka in his yellow raincoat, hood up against the rain.
    s += kit.person(238, 446, 80, { dress: '#f2c230', hairStyle: 'short', pose: 'point' });
    if (!A('raka-hood')) {
      s += kit.path('M 224 388 A 15 16 0 0 1 252 388 L 252 396 Q 238 388 224 396 Z', '#f2c230');
      s += kit.ell(238, 384, 10.5, 11.5, '#c68850');
      s += kit.circ(234, 383, 1.5, '#26221f');
      s += kit.circ(242, 383, 1.5, '#26221f');
      s += kit.path('M 234 390 Q 238 394 242 390', 'none', 'stroke="#7c4a2d" stroke-width="1.8" fill="none" stroke-linecap="round"');
    }

    // Mbak Tini under her umbrella; Pak Wiryo wheeling his bicycle home.
    s += kit.person(356, 446, 94, { dress: '#8e2f45', hairStyle: 'bun', pose: 'hold' });
    s += kit.line(356, 398, 356, 330, '#3a2c22', 3.6);
    s += kit.umbrella(356, 306, 64, A('tini-umbrella') ? '#c0392b' : '#1d7a8c');
    s += kit.person(470, 446, 96, {
      shirt: '#2a6fd4',
      pants: '#33526b',
      hat: 'cap',
      hatColour: '#264653',
      pose: 'carry',
    });
    s += kit.bicycle(478, 448, 0.95, '#c0392b', A('bicycle-basket') ? null : '#ff8fab');

    // Rain over everything, identical in both panels.
    s += kit.rain(123, 130);
    return s;
  },
};
