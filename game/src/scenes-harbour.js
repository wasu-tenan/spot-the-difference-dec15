// scenes-harbour.js — the two salt-air pictures: dawn on the Teluk Arang
// harbour (scene 1, 7 differences) and dusk at the Tanjung Layar lighthouse
// (scene 3, 9 differences). Each scene paints both panels from one function;
// the `alt` set names the differences switched on in the changed panel.

export const dawnHarbour = {
  id: 'harbour',
  number: 1,
  name: 'Teluk Arang at First Light',
  place: 'Dawn harbour · 06.04',
  neighbours: ['Sinta', 'Bimo', 'Pak Darma'],
  accent: '#e76f51',
  diffs: [
    { id: 'office-window', name: 'the blue house window', x: 152, y: 252, r: 27 },
    { id: 'harbour-sign', name: 'the PELABUHAN sign number', x: 52, y: 268, r: 30 },
    { id: 'sinta-ribbon', name: "Sinta's yellow hair ribbon", x: 121, y: 353, r: 26 },
    { id: 'sail-number', name: 'the number on the big sail', x: 263, y: 283, r: 32 },
    { id: 'kite-bows', name: "the bows on Bimo's kite tail", x: 372, y: 152, r: 40 },
    { id: 'orange-crate', name: 'the crate of oranges on the dock', x: 418, y: 410, r: 33 },
    { id: 'dock-lamp', name: 'the lamp at the end of the dock', x: 556, y: 330, r: 32 },
  ],
  draw(kit, alt) {
    const A = (id) => alt.has(id);
    let s = kit.sky([
      [0, '#35507e'],
      [0.36, '#c97b8a'],
      [0.58, '#f2a56b'],
      [0.72, '#ffd9a0'],
      [1, '#ffe9bd'],
    ]);
    s += kit.sun(462, 208, 27, '#ffe3a3', '#ff9e5e');
    s += kit.cloud(66, 62, 1.05, '#f6c6c0', 0.85);
    s += kit.cloud(268, 44, 0.8, '#f9d3c4', 0.8);
    s += kit.cloud(452, 96, 0.66, '#f6c6c0', 0.75);
    s += kit.gull(142, 92, 1.1, '#2e3d52');
    s += kit.gull(188, 68, 0.85, '#2e3d52');
    s += kit.gull(96, 128, 0.95, '#2e3d52');
    s += kit.gull(520, 60, 0.9, '#2e3d52');

    // Mount Arang smoking over the bay, and the far headland.
    s += kit.poly(
      [
        [-10, 254],
        [88, 148],
        [128, 190],
        [196, 254],
      ],
      '#4a5d7e',
    );
    s += kit.poly(
      [
        [66, 176],
        [88, 148],
        [106, 172],
        [92, 184],
        [78, 186],
      ],
      'rgba(255,240,220,0.75)',
    );
    for (const [sx, sy, sr] of [
      [92, 132, 9],
      [104, 116, 12],
      [120, 98, 15],
    ])
      s += kit.circ(sx, sy, sr, '#e8dfe8', 'opacity="0.55"');
    s += kit.hills(258, '#5d7191', [
      [330, 8],
      [430, 34],
      [520, 18],
      [600, 40],
    ]);

    // The sea, with the sun's broken reflection running to the dock.
    const sea = kit.grad('sea', [
      [0, '#2a8a94'],
      [0.4, '#1d6f77'],
      [1, '#123f4c'],
    ]);
    s += kit.rect(0, 252, 600, 198, sea);
    for (let i = 0; i < 16; i++) {
      const y = 262 + i * 9;
      const w = 16 + i * 4.5;
      s += kit.line(462 - w / 2 + (i % 3) * 5 - 5, y, 462 + w / 2 + (i % 3) * 5 - 5, y, '#ffb37a', 3.4, 'opacity="0.55"');
    }
    s += kit.waterSparkles(41, 258, 396, 46, '#cfeef2');

    // Harbour buildings on the left shore.
    s += kit.rect(0, 296, 212, 14, '#7a6248');
    s += kit.palm(186, 300, 0.92, -1);
    s += kit.house(8, 302, 86, 96, {
      wall: '#f2d8a7',
      roof: '#b5502f',
      cols: 2,
      rows: 2,
      litWindows: [0, 3],
    });
    s += kit.house(100, 302, 70, 74, {
      wall: '#a8dadc',
      roof: '#6b4226',
      cols: 2,
      rows: 2,
      litWindows: A('office-window') ? [] : [1],
    });
    s += kit.sign(2, 258, 106, 21, A('harbour-sign') ? 'PELABUHAN 01' : 'PELABUHAN 07', '#264653', '#ffe9bd', 11.5);
    s += kit.bunting(96, 196, 186, 222, 7, ['#e63946', '#ffd76a', '#2a9d8f', '#f4a261'], { sag: 20 });

    // The big fishing boat, sail number 7, riding at anchor.
    s += kit.ell(244, 362, 62, 8, 'rgba(10,40,50,0.35)');
    s += kit.poly(
      [
        [248, 212],
        [248, 326],
        [294, 326],
      ],
      '#fdf3d8',
    );
    s += kit.poly(
      [
        [240, 224],
        [240, 326],
        [200, 326],
      ],
      '#f6e3ba',
    );
    s += kit.poly(
      [
        [240, 272],
        [240, 292],
        [216, 292],
      ],
      '#e76f51',
    );
    s += kit.text(264, 296, A('sail-number') ? '1' : '7', 34, '#b5502f');
    s += kit.line(244, 332, 244, 202, '#6b4226', 5);
    s += kit.poly(
      [
        [244, 202],
        [268, 209],
        [244, 217],
      ],
      '#e63946',
    );
    s += kit.poly(
      [
        [194, 330],
        [296, 330],
        [274, 358],
        [216, 358],
      ],
      '#9c4a2f',
    );
    s += kit.rect(194, 330, 102, 7, '#6b4226');
    s += kit.text(245, 351, 'ARANG', 13, '#ffe9bd');
    s += kit.circ(222, 344, 4.5, '#ffd76a');
    s += kit.circ(268, 344, 4.5, '#ffd76a');

    // A rowboat and a channel buoy to the right.
    s += kit.ell(508, 372, 44, 6, 'rgba(10,40,50,0.35)');
    s += kit.poly(
      [
        [466, 352],
        [550, 352],
        [534, 372],
        [482, 372],
      ],
      '#2a7f8f',
    );
    s += kit.rect(466, 352, 84, 6, '#1d5a66');
    s += kit.line(492, 352, 520, 336, '#6b4226', 4);
    s += kit.text(508, 367, 'SINTA', 11, '#ffe9bd');
    s += kit.circ(356, 384, 10, '#e63946');
    s += kit.rect(346, 380, 20, 7, '#fdf3d8');
    s += kit.ell(356, 396, 16, 3.5, 'rgba(255,255,255,0.35)');

    // Bimo's kite, high over the water; its tail loses two bows.
    s += kit.line(322, 394, 372, 132, 'rgba(38,34,31,0.55)', 1.6);
    s += kit.kite(372, 92, 0.92, '#e63946', '#ffd76a', A('kite-bows') ? 2 : 4, '#2a9d8f');

    // The wooden dock across the foreground.
    s += kit.rect(0, 392, 600, 58, '#8a5a33');
    s += kit.rect(0, 386, 600, 10, '#a9744f');
    for (let x = 24; x < 600; x += 48) s += kit.line(x, 396, x, 450, 'rgba(0,0,0,0.22)', 2.4);
    s += kit.line(0, 420, 600, 420, 'rgba(0,0,0,0.18)', 2.4);
    for (const px of [58, 208, 392, 544]) s += kit.rect(px, 374, 13, 76, '#6b4226', 3);
    s += kit.gull(214, 368, 0.8, '#e8eef2');
    // A fishing net draped over the rail to dry.
    for (let i = 0; i < 6; i++) s += kit.line(404 + i * 13, 390, 398 + i * 13, 428, 'rgba(240,234,216,0.5)', 1.6);
    for (let i = 0; i < 4; i++) s += kit.line(400, 396 + i * 10, 472, 392 + i * 10, 'rgba(240,234,216,0.5)', 1.6);

    // Neighbours on the dock: Sinta waves, Bimo flies the kite, Pak Darma fishes.
    s += kit.person(108, 444, 92, {
      dress: '#e63946',
      hairStyle: 'long',
      ribbon: A('sinta-ribbon') ? null : '#ffd76a',
      pose: 'wave',
    });
    s += kit.person(300, 444, 84, {
      shirt: '#2a9d8f',
      pants: '#264653',
      hat: 'cap',
      hatColour: '#e9c46a',
      pose: 'point',
    });
    s += kit.person(478, 444, 100, {
      shirt: '#e9c46a',
      pants: '#5d4a3a',
      hat: 'cone',
      hatColour: '#d9b878',
      pose: 'hold',
    });
    s += kit.line(492, 402, 562, 338, '#6b4226', 3.4);
    s += kit.line(562, 338, 562, 384, 'rgba(240,240,240,0.8)', 1.5);
    s += kit.circ(562, 386, 4, '#e63946');
    s += kit.cat(196, 446, 1.05, '#e8913a');

    // Crates, a barrel, and the dock lamp.
    s += kit.crate(392, 446, 54, '#a9744f', A('orange-crate') ? null : '#f4842c');
    s += kit.crate(150, 446, 42, '#8a5a33', '#7fb069');
    s += kit.barrel(42, 446, 0.95);
    s += kit.lampPost(556, 446, 104, !A('dock-lamp'));
    return s;
  },
};

export const lighthouseCliff = {
  id: 'lighthouse',
  number: 3,
  name: 'Mercusuar Tanjung Layar',
  place: 'Lighthouse cliff · 18.47',
  neighbours: ['Keeper Bram', 'Ayu', 'Putih the goat'],
  accent: '#e9c46a',
  diffs: [
    { id: 'moon-shape', name: 'the moon over Tanjung Layar', x: 84, y: 66, r: 34 },
    { id: 'roof-flag', name: 'the flag on the lighthouse roof', x: 510, y: 44, r: 28 },
    { id: 'cottage-smoke', name: "the smoke from Bram's cottage chimney", x: 400, y: 116, r: 32 },
    { id: 'middle-stripe', name: 'the middle stripe of the lighthouse', x: 492, y: 175, r: 34 },
    { id: 'telescope', name: "Ayu's brass telescope", x: 250, y: 282, r: 34 },
    { id: 'year-stone', name: 'the year carved on the path stone', x: 352, y: 312, r: 32 },
    { id: 'path-lantern', name: 'the lantern on the cliff path', x: 398, y: 344, r: 30 },
    { id: 'goat-bell', name: "the bell on Putih the goat's collar", x: 556, y: 212, r: 28 },
    { id: 'channel-buoy', name: 'the striped channel buoy', x: 248, y: 404, r: 30 },
  ],
  draw(kit, alt) {
    const A = (id) => alt.has(id);
    let s = kit.sky([
      [0, '#1d2b53'],
      [0.42, '#5b4a8a'],
      [0.66, '#c95d7b'],
      [0.8, '#f29a6b'],
      [1, '#ffb37a'],
    ]);
    s += kit.stars(97, 70, 150);
    s += kit.moon(84, 66, 21, !A('moon-shape'));
    s += kit.cloud(210, 58, 0.85, '#8a6ba8', 0.55);
    s += kit.cloud(420, 40, 0.7, '#7a5f9e', 0.5);
    s += kit.gull(160, 128, 1, '#232c44');
    s += kit.gull(206, 106, 0.8, '#232c44');
    s += kit.gull(300, 148, 0.9, '#232c44');

    // The sea takes the left and bottom of the picture.
    const sea = kit.grad('sea', [
      [0, '#2c5f7c'],
      [0.45, '#1d4763'],
      [1, '#10293d'],
    ]);
    s += kit.rect(0, 292, 600, 158, sea);
    s += kit.waterSparkles(53, 300, 444, 52, '#ffd9a0');
    s += kit.hills(296, '#3d4a6e', [
      [0, 22],
      [90, 38],
      [180, 16],
      [270, 30],
    ]);

    // The cliff, grass-capped, with strata lines and a winding path.
    s += kit.poly(
      [
        [318, 450],
        [352, 318],
        [408, 252],
        [470, 232],
        [600, 222],
        [600, 450],
      ],
      '#5d4a3a',
    );
    s += kit.poly(
      [
        [408, 252],
        [470, 232],
        [600, 222],
        [600, 244],
        [472, 254],
        [420, 272],
      ],
      '#3f7a4a',
    );
    for (const [x1, y1, x2, y2] of [
      [360, 340, 600, 300],
      [348, 384, 600, 348],
      [338, 424, 600, 396],
    ])
      s += kit.line(x1, y1, x2, y2, 'rgba(0,0,0,0.22)', 5);
    s += kit.poly(
      [
        [438, 256],
        [462, 256],
        [428, 330],
        [452, 398],
        [430, 450],
        [398, 450],
        [414, 392],
        [392, 326],
      ],
      '#c9b18c',
    );
    s += kit.bush(560, 252, 0.9, '#2e6b3e', '#ffd76a');
    s += kit.bush(430, 262, 0.7, '#2e6b3e', '#ff8fab');
    s += kit.tree(578, 250, 0.72, '#2e6b3e', '#1f4c2c');

    // Foam where the sea worries the cliff foot.
    for (const [fx, fy, fr] of [
      [330, 438, 30],
      [368, 446, 22],
      [300, 424, 18],
    ])
      s += kit.ell(fx, fy, fr, 5, 'rgba(240,248,250,0.5)');

    // Bram's cottage, chimney smoking, windows lit for supper.
    s += kit.house(356, 264, 94, 74, {
      wall: '#f6e3ba',
      roof: '#9c4a2f',
      cols: 2,
      rows: 2,
      litWindows: [0, 1, 3],
    });
    s += kit.rect(386, 152, 14, 30, '#8a5a4a', 2);
    if (!A('cottage-smoke')) {
      for (const [sx, sy, sr] of [
        [394, 140, 8],
        [404, 122, 11],
        [418, 102, 14],
      ])
        s += kit.circ(sx, sy, sr, '#e8dfe8', 'opacity="0.6"');
    } else {
      s += kit.circ(394, 140, 8, '#e8dfe8', 'opacity="0.6"');
    }
    s += kit.stringLights(360, 206, 466, 128, 7, ['#ffd76a', '#ff8fab', '#7fd1c8'], { sag: 16, bulbR: 4.4 });
    s += kit.pot(352, 268, 0.8, '#b5502f', '#2e7d4f', '#ffd76a');
    s += kit.crate(452, 268, 36, '#a9744f', '#e63946');

    // The lighthouse itself: tapered tower, three stripes, lit lamp room.
    const beam = kit.grad(
      'beam',
      [
        [0, 'rgba(255,227,163,0.55)'],
        [1, 'rgba(255,227,163,0)'],
      ],
      false,
    );
    s += kit.poly(
      [
        [486, 66],
        [486, 88],
        [52, 196],
        [52, 128],
      ],
      beam,
    );
    s += kit.poly(
      [
        [466, 240],
        [474, 88],
        [510, 88],
        [518, 240],
      ],
      '#fdf3d8',
    );
    const stripe = (yTop, yBottom, colour) => {
      const t = (y) => 466 + ((240 - y) / 152) * 8;
      const r = (y) => 518 - ((240 - y) / 152) * 8;
      return kit.poly(
        [
          [t(yBottom), yBottom],
          [t(yTop), yTop],
          [r(yTop), yTop],
          [r(yBottom), yBottom],
        ],
        colour,
      );
    };
    s += stripe(112, 140, '#c0392b');
    s += stripe(162, 190, A('middle-stripe') ? '#1d7a8c' : '#c0392b');
    s += stripe(212, 240, '#c0392b');
    s += kit.windowPane(484, 144, 15, 19, true, '#264653');
    s += kit.rect(483, 206, 18, 34, '#264653', 6);
    s += kit.rect(464, 82, 56, 9, '#264653', 3);
    s += kit.rect(474, 56, 36, 27, '#ffe3a3', 3);
    s += kit.circ(492, 69, 17, '#ffd76a', 'opacity="0.75"');
    s += kit.circ(492, 69, 8, '#fff3cf');
    for (const bx of [474, 486, 498, 510]) s += kit.line(bx, 56, bx, 83, '#264653', 3);
    s += kit.poly(
      [
        [468, 58],
        [516, 58],
        [492, 34],
      ],
      '#9c4a2f',
    );
    s += kit.line(492, 36, 492, 18, '#264653', 3);
    s += kit.poly(
      [
        [492, 19],
        [522, 26],
        [492, 34],
      ],
      A('roof-flag') ? '#2a6fd4' : '#e63946',
    );

    // Keeper Bram waves from the path; Putih the goat grazes beside him.
    s += kit.person(438, 256, 84, {
      shirt: '#264653',
      pants: '#1d2b3a',
      hat: 'brim',
      hatColour: '#1d2b3a',
      pose: 'wave',
    });
    s += kit.circ(438, 218, 3, '#ffd76a');
    s += kit.circ(438, 228, 3, '#ffd76a');
    s += kit.goat(528, 254, 0.98, '#f0ead8', A('goat-bell') ? null : '#e9c46a');

    // The carved year stone and the lanterns down the cliff path.
    s += kit.sign(318, 300, 68, 25, A('year-stone') ? 'EST. 1879' : 'EST. 1874', '#6e6257', '#fdf3d8', 14);
    s += kit.lampPost(398, 368, 62, !A('path-lantern'));
    s += kit.lampPost(462, 424, 58, true);

    // Grass tufts, fallen rocks and a rope fence along the cliff path.
    for (const [gx, gy] of [[486, 300], [528, 336], [500, 386], [556, 404], [468, 428]]) {
      s += kit.line(gx, gy, gx - 5, gy - 13, '#3f7a4a', 3);
      s += kit.line(gx, gy, gx + 1, gy - 15, '#4c8a58', 3);
      s += kit.line(gx, gy, gx + 6, gy - 12, '#3f7a4a', 3);
    }
    for (const [rx, ry, rr] of [[516, 368, 13], [566, 330, 10], [492, 442, 15]])
      s += kit.ell(rx, ry, rr, rr * 0.62, '#6e5a48');
    for (const [fx, fy] of [[452, 300], [440, 348], [458, 400]])
      s += kit.rect(fx, fy - 26, 5, 26, '#6b4226', 2);
    s += kit.line(454, 282, 442, 330, 'rgba(240,234,216,0.55)', 2.2);
    s += kit.line(442, 330, 460, 382, 'rgba(240,234,216,0.55)', 2.2);
    // A distant sail coming home under the moon, and its broken reflection.
    s += kit.poly([[66, 330], [66, 296], [88, 330]], 'rgba(240,234,216,0.8)');
    s += kit.poly([[62, 330], [62, 304], [48, 330]], 'rgba(240,234,216,0.55)');
    s += kit.poly([[44, 332], [92, 332], [82, 342], [54, 342]], '#3a2c3a');
    for (let i = 0; i < 7; i++)
      s += kit.line(72 + (i % 3) * 6, 352 + i * 11, 96 + (i % 3) * 6, 352 + i * 11, '#f6ead0', 2.6, 'opacity="0.4"');

    // Ayu on the rocks with her telescope, watching for her father's boat.
    s += kit.ell(298, 342, 58, 15, '#4a4238');
    s += kit.ell(272, 334, 34, 11, '#5d5244');
    s += kit.person(306, 338, 80, {
      dress: '#7b4a9e',
      hairStyle: 'bun',
      pose: 'hold',
    });
    const scopeColour = A('telescope') ? '#1d7a8c' : '#c9973f';
    s += kit.line(282, 338, 268, 300, '#3a2c22', 3.4);
    s += kit.line(282, 338, 296, 300, '#3a2c22', 3.4);
    s += kit.line(282, 338, 282, 302, '#3a2c22', 3.4);
    s += kit.line(296, 304, 238, 276, scopeColour, 11);
    s += kit.line(252, 283, 238, 276, '#264653', 13);
    s += kit.circ(237, 275, 6, '#bfe8f2');

    // A rowboat with a lantern, and the striped channel buoy.
    s += kit.ell(142, 392, 48, 6, 'rgba(6,24,36,0.4)');
    s += kit.poly(
      [
        [96, 374],
        [188, 374],
        [170, 396],
        [114, 396],
      ],
      '#7a3b1e',
    );
    s += kit.rect(96, 374, 92, 6, '#5d2c14');
    s += kit.text(142, 392, 'LAYAR', 12, '#ffe9bd');
    s += kit.line(176, 374, 176, 340, '#3a2c22', 3.4);
    s += kit.lantern(176, 332, 9, '#ffb84d');
    s += kit.poly(
      [
        [234, 420],
        [262, 420],
        [256, 392],
        [240, 392],
      ],
      A('channel-buoy') ? '#2a6fd4' : '#e63946',
    );
    s += kit.rect(238, 402, 20, 8, '#fdf3d8');
    s += kit.circ(248, 388, 5, '#ffd76a');
    s += kit.ell(248, 424, 20, 4, 'rgba(240,248,250,0.4)');
    return s;
  },
};
