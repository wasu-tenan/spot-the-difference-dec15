// scenes-town.js — the two lamplit town pictures: the Jalan Kenanga night
// market (scene 2, 8 differences) and Cempaka station in the morning
// (scene 4, 10 differences). One drawing paints both panels; the `alt` set
// switches the named differences on in the changed panel.

// A market stall: striped awning, two posts, a counter with a patterned
// front. Goods and stallholders are drawn by the scene on top of this frame.
function stallFrame(kit, x, w, stripeA, stripeB, counter) {
  let s = '';
  s += kit.rect(x + 6, 262, 7, 142, '#5d4030');
  s += kit.rect(x + w - 13, 262, 7, 142, '#5d4030');
  // Awning: a shallow trapezoid cut into alternating stripes.
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const topX = (t) => x + 12 + t * (w - 24);
    const botX = (t) => x - 10 + t * (w + 20);
    s += kit.poly(
      [
        [topX(t0), 230],
        [topX(t1), 230],
        [botX(t1), 270],
        [botX(t0), 270],
      ],
      i % 2 ? stripeB : stripeA,
    );
  }
  // Scalloped valance along the awning's front edge.
  for (let i = 0; i < 10; i++)
    s += kit.circ(x - 4 + (i + 0.5) * ((w + 8) / 10), 270, (w + 8) / 20, i % 2 ? stripeB : stripeA);
  s += kit.rect(x, 338, w, 66, counter, 4);
  s += kit.rect(x - 4, 330, w + 8, 12, '#7a5230', 4);
  for (let i = 0; i < 6; i++)
    s += kit.rect(x + 10 + i * ((w - 20) / 6), 352, (w - 20) / 6 - 8, 38, 'rgba(255,255,255,0.14)', 3);
  return s;
}

// A pyramid of round fruit on a tray.
function fruitPile(kit, cx, baseY, colour, rows = 3) {
  let s = kit.ell(cx, baseY + 3, 34, 6, '#7a5230');
  for (let row = 0; row < rows; row++) {
    const count = rows + 1 - row;
    for (let i = 0; i < count; i++) {
      const x = cx + (i - (count - 1) / 2) * 17;
      const y = baseY - 8 - row * 14;
      s += kit.circ(x, y, 9, colour);
      s += kit.circ(x - 3, y - 3, 2.6, 'rgba(255,255,255,0.5)');
    }
  }
  return s;
}

export const nightMarket = {
  id: 'market',
  number: 2,
  name: 'Pasar Malam Jalan Kenanga',
  place: 'Night market · 19.38',
  neighbours: ['Ibu Rara', 'Dimas', 'Nenek Sari'],
  accent: '#ff8fab',
  diffs: [
    { id: 'festoon-bulb', name: 'one bulb on the festoon lights', x: 488, y: 143, r: 28 },
    { id: 'rara-scarf', name: "Ibu Rara's headscarf", x: 108, y: 289, r: 30 },
    { id: 'satay-sign', name: "the number on Ibu Rara's satay sign", x: 68, y: 293, r: 30 },
    { id: 'satay-skewers', name: 'the skewers on the satay grill', x: 146, y: 320, r: 30 },
    { id: 'dimas-balloon', name: "Dimas's balloon", x: 224, y: 296, r: 34 },
    { id: 'fruit-price', name: 'the price on the fruit sign', x: 300, y: 281, r: 32 },
    { id: 'hanging-lantern', name: 'the middle lantern on the toy stall', x: 492, y: 302, r: 32 },
    { id: 'stall-cat', name: 'the cat asleep under the fruit stall', x: 258, y: 432, r: 30 },
  ],
  draw(kit, alt) {
    const A = (id) => alt.has(id);
    let s = kit.sky([
      [0, '#111736'],
      [0.45, '#2b2a5e'],
      [0.75, '#4a2c5e'],
      [1, '#5e3350'],
    ]);
    s += kit.stars(31, 80, 170);
    s += kit.moon(548, 52, 17, true);

    // Rooftops behind the market, windows lit, a dome on the skyline.
    s += kit.rect(0, 196, 600, 90, '#1d1b3d');
    for (const [hx, hw, hh] of [
      [0, 90, 52],
      [96, 76, 70],
      [430, 84, 62],
      [520, 80, 48],
    ]) {
      s += kit.rect(hx, 286 - hh, hw, hh, '#23204a');
      s += kit.poly(
        [
          [hx - 4, 286 - hh],
          [hx + hw / 2, 286 - hh - 24],
          [hx + hw + 4, 286 - hh],
        ],
        '#191736',
      );
      for (let i = 0; i < 4; i++)
        s += kit.rect(hx + 12 + (i % 2) * (hw - 34), 292 - hh + Math.floor(i / 2) * 26, 11, 14, i === 2 ? '#3a3a6e' : '#ffd76a', 2);
    }
    s += kit.path('M 268 232 A 34 34 0 0 1 336 232 Z', '#23204a');
    s += kit.line(302, 198, 302, 182, '#23204a', 4);
    s += kit.circ(302, 178, 5, '#e9c46a');
    s += kit.rect(348, 196, 13, 90, '#23204a');
    s += kit.poly(
      [
        [344, 196],
        [365, 196],
        [354, 172],
      ],
      '#191736',
    );

    // The great arch sign, ringed with bulbs.
    s += kit.rect(158, 96, 10, 150, '#5d4030');
    s += kit.rect(432, 96, 10, 150, '#5d4030');
    s += kit.sign(168, 58, 264, 46, 'PASAR MALAM', '#6e1f2e', '#ffd76a', 31);
    for (let i = 0; i < 13; i++) {
      const bx = 176 + i * 20.6;
      s += kit.circ(bx, 62, 3.4, i % 2 ? '#ff8fab' : '#ffd76a');
      s += kit.circ(bx, 100, 3.4, i % 2 ? '#ffd76a' : '#ff8fab');
    }
    s += kit.stringLights(0, 128, 168, 84, 8, ['#ffd76a', '#ff8fab', '#7fd1c8'], { sag: 30, bulbR: 5.4 });
    s += kit.stringLights(432, 84, 600, 128, 8, ['#ff8fab', '#7fd1c8', '#ffd76a'], {
      sag: 30,
      bulbR: 5.4,
      swapIndex: A('festoon-bulb') ? 5 : -1,
      swapColour: '#8aff5e',
    });
    s += kit.stringLights(60, 176, 540, 176, 13, ['#ffd76a', '#ffb84d'], { sag: 40, bulbR: 4.6 });

    // Street and pools of lamplight.
    s += kit.rect(0, 400, 600, 50, '#241a38');
    for (const px of [108, 300, 492]) s += kit.ell(px, 424, 96, 15, 'rgba(255,183,106,0.16)');
    s += kit.groundSpeckle(61, 404, 40, 'rgba(255,255,255,0.07)');

    // Left stall: Ibu Rara's satay, smoke curling off the grill.
    s += stallFrame(kit, 24, 168, '#c0392b', '#fdf3d8', '#7a3b1e');
    s += kit.person(108, 376, 98, {
      shirt: '#7a3b1e',
      hairStyle: 'scarf',
      scarf: A('rara-scarf') ? '#2a9d8f' : '#e76f51',
      apron: '#fdf3d8',
      pose: 'hold',
    });
    // Redraw the counter front so Ibu Rara stands behind her stall.
    s += kit.rect(24, 338, 168, 66, '#7a3b1e', 4);
    s += kit.rect(20, 330, 176, 12, '#7a5230', 4);
    for (let i = 0; i < 6; i++)
      s += kit.rect(34 + i * 24.6, 352, 16.6, 38, 'rgba(255,255,255,0.14)', 3);
    s += kit.sign(34, 282, 68, 23, A('satay-sign') ? 'SATE 13' : 'SATE 12', '#264653', '#ffe9bd', 15);
    for (let i = 0; i < 4; i++) {
      const cx = 178;
      const cy = 292 + i * 11;
      s += kit.circ(cx, cy, 5.5, '#c0392b');
      s += kit.circ(cx - 8, cy + 3, 4.6, '#e63946');
    }
    s += kit.rect(118, 318, 58, 16, '#3a2c22', 3);
    const skewers = A('satay-skewers') ? 4 : 6;
    for (let i = 0; i < skewers; i++) {
      const sx = 126 + i * 9;
      s += kit.line(sx, 332, sx - 4, 302, '#d9b878', 2.2);
      for (let j = 0; j < 3; j++) s += kit.circ(sx - 2 - j, 316 - j * 6, 4.2, j % 2 ? '#a85b2a' : '#c97b3f');
    }
    for (const [sx, sy, sr] of [
      [140, 292, 7],
      [150, 276, 9],
      [162, 258, 11],
    ])
      s += kit.circ(sx, sy, sr, '#e8dfe8', 'opacity="0.35"');
    s += kit.crate(34, 446, 44, '#a9744f', '#7fb069');

    // Centre stall: fruit pyramids under a hand-painted price sign.
    s += stallFrame(kit, 216, 168, '#1d7a8c', '#fdf3d8', '#5d4030');
    s += kit.sign(258, 270, 84, 23, A('fruit-price') ? 'BUAH 6.000' : 'BUAH 5.000', '#7a3b1e', '#ffe9bd', 14.5);
    s += fruitPile(kit, 252, 330, '#f4842c');
    s += fruitPile(kit, 302, 330, '#e63946');
    s += fruitPile(kit, 352, 330, '#ffd76a');
    for (let i = 0; i < 5; i++) s += kit.circ(238 + i * 30, 318, 7, '#7fb069');
    s += kit.barrel(368, 446, 0.85, '#6b4226');

    // Right stall: lanterns, pinwheels and kites for sale.
    s += stallFrame(kit, 408, 168, '#7b4a9e', '#ffd76a', '#4a2c5e');
    const lanternColours = ['#e63946', '#ffb84d', '#2a9d8f', '#ff8fab', '#ffd76a'];
    for (let i = 0; i < 5; i++) {
      if (i === 2 && A('hanging-lantern')) continue;
      const lx = 432 + i * 30;
      s += kit.line(lx, 272, lx, 288, 'rgba(240,234,216,0.6)', 1.6);
      s += kit.lantern(lx, 302, 12, lanternColours[i]);
    }
    for (const [px, py, pc] of [
      [446, 352, '#e63946'],
      [492, 346, '#2a9d8f'],
      [538, 352, '#ffd76a'],
    ]) {
      s += kit.line(px, 384, px, py, '#d9b878', 2.6);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        s += kit.poly(
          [
            [px, py],
            [px + Math.cos(a) * 17, py + Math.sin(a) * 17],
            [px + Math.cos(a + 0.7) * 10, py + Math.sin(a + 0.7) * 10],
          ],
          pc,
        );
      }
      s += kit.circ(px, py, 3.4, '#fdf3d8');
    }
    s += kit.kite(556, 316, 0.42, '#2a9d8f', '#ff8fab', 2, '#ffd76a');

    // Foreground neighbours: Dimas with his balloon, Nenek Sari with a basket.
    s += kit.line(212, 402, 222, 322, 'rgba(240,234,216,0.75)', 1.7);
    s += kit.ell(224, 296, 21, 26, A('dimas-balloon') ? '#8e44ad' : '#e63946');
    s += kit.ell(216, 286, 6, 10, 'rgba(255,255,255,0.45)');
    s += kit.poly(
      [
        [219, 321],
        [229, 321],
        [224, 328],
      ],
      A('dimas-balloon') ? '#8e44ad' : '#e63946',
    );
    s += kit.person(196, 446, 78, {
      shirt: '#ffd76a',
      pants: '#264653',
      hat: 'cap',
      hatColour: '#e63946',
      pose: 'wave',
    });
    s += kit.person(404, 446, 84, {
      dress: '#8a5a33',
      hair: '#d8d3c8',
      hairStyle: 'bun',
      pose: 'carry',
    });
    s += kit.poly(
      [
        [372, 408],
        [404, 408],
        [398, 434],
        [378, 434],
      ],
      '#a9744f',
    );
    s += kit.circ(382, 406, 7, '#f4842c');
    s += kit.circ(394, 404, 7, '#e63946');
    if (!A('stall-cat')) s += kit.cat(258, 448, 0.92, '#8d99ae');
    s += kit.pot(120, 448, 0.85, '#b5502f', '#2e7d4f', '#ff8fab');
    s += kit.pot(540, 448, 0.85, '#264653', '#2e7d4f', '#ffd76a');
    return s;
  },
};

export const morningStation = {
  id: 'station',
  number: 4,
  name: 'Stasiun Cempaka Pagi',
  place: 'Train station · 06.02',
  neighbours: ['Pak Hadi', 'Lestari', 'the 06.15 to Arang'],
  accent: '#2a7f8f',
  diffs: [
    { id: 'station-clock', name: 'the hands of the station clock', x: 180, y: 232, r: 36 },
    { id: 'platform-sign', name: 'the platform number sign', x: 334, y: 191, r: 32 },
    { id: 'departure-board', name: 'the Arang departure time', x: 308, y: 258, r: 36 },
    { id: 'passenger-hat', name: "the passenger's hat in the train window", x: 520, y: 248, r: 30 },
    { id: 'train-number', name: 'the number on the train', x: 470, y: 318, r: 32 },
    { id: 'hadi-cap', name: "Pak Hadi's conductor cap", x: 120, y: 356, r: 30 },
    { id: 'suitcase-sticker', name: "the sticker on Lestari's suitcase", x: 286, y: 420, r: 30 },
    { id: 'bench-newspaper', name: 'the newspaper left on the bench', x: 75, y: 418, r: 30 },
    { id: 'fourth-pigeon', name: 'the fourth pigeon on the platform', x: 490, y: 432, r: 28 },
    { id: 'platform-flowers', name: 'the flowers in the platform pot', x: 524, y: 424, r: 30 },
  ],
  draw(kit, alt) {
    const A = (id) => alt.has(id);
    let s = kit.sky([
      [0, '#7fb8d9'],
      [0.5, '#cfe8dd'],
      [0.78, '#fdf0d5'],
      [1, '#ffe3ba'],
    ]);
    s += kit.sun(72, 66, 24, '#ffe9a3', '#ffd76a');
    s += kit.cloud(210, 52, 0.9, '#ffffff', 0.92);
    s += kit.cloud(470, 40, 0.75, '#ffffff', 0.9);
    s += kit.gull(320, 84, 0.9, '#3d5a73');
    s += kit.gull(364, 66, 0.75, '#3d5a73');
    s += kit.hills(300, '#8fb8a8', [
      [0, 30],
      [120, 62],
      [240, 26],
      [360, 48],
      [480, 20],
      [600, 40],
    ]);
    s += kit.palm(588, 330, 0.8, -1);

    // Overhead wires on their poles.
    for (const wx of [388, 560]) {
      s += kit.line(wx, 348, wx, 128, '#4a4238', 5);
      s += kit.line(wx - 34, 140, wx + 34, 140, '#4a4238', 4);
    }
    s += kit.line(354, 140, 594, 140, 'rgba(38,34,31,0.6)', 2);
    s += kit.line(354, 152, 594, 152, 'rgba(38,34,31,0.45)', 2);

    // The station building: cream walls, tiled roof, arched windows.
    s += kit.rect(24, 196, 336, 140, '#f6e3ba');
    s += kit.rect(24, 196, 336, 10, 'rgba(0,0,0,0.1)');
    s += kit.poly(
      [
        [8, 200],
        [64, 152],
        [320, 152],
        [376, 200],
      ],
      '#9c4a2f',
    );
    s += kit.poly(
      [
        [64, 152],
        [320, 152],
        [376, 200],
        [320, 200],
      ],
      'rgba(0,0,0,0.14)',
    );
    for (let i = 0; i < 9; i++) s += kit.line(40 + i * 38, 196, 76 + i * 32, 156, 'rgba(0,0,0,0.16)', 3);
    s += kit.sign(62, 164, 260, 34, 'STASIUN CEMPAKA', '#264653', '#ffe9bd', 22);
    s += kit.bunting(24, 206, 360, 206, 12, ['#e63946', '#ffd76a', '#2a9d8f'], { sag: 14 });
    for (const wx of [52, 104, 232, 284]) {
      s += kit.path(`M ${wx} 336 L ${wx} 262 A 17 17 0 0 1 ${wx + 34} 262 L ${wx + 34} 336 Z`, '#7a3b1e');
      s += kit.path(`M ${wx + 4} 332 L ${wx + 4} 264 A 13 13 0 0 1 ${wx + 30} 264 L ${wx + 30} 332 Z`, '#bfe0ea');
      s += kit.line(wx + 17, 250, wx + 17, 332, '#7a3b1e', 3);
    }
    // The great clock: six o'clock in one picture, half past in the other.
    s += kit.circ(180, 232, 29, '#264653');
    s += kit.circ(180, 232, 24, '#fdf6e0');
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      s += kit.circ(180 + Math.sin(a) * 19, 232 - Math.cos(a) * 19, 1.8, '#264653');
    }
    const minuteAngle = A('station-clock') ? Math.PI : 0; // :00 becomes :30
    s += kit.line(180, 232, 180 + Math.sin(minuteAngle) * 18, 232 - Math.cos(minuteAngle) * 18, '#264653', 3.4);
    s += kit.line(180, 232, 180 - 9, 232 + 11, '#264653', 4.6); // hour hand near six
    s += kit.circ(180, 232, 3.4, '#c0392b');
    s += kit.path('M 158 336 L 158 286 A 22 22 0 0 1 202 286 L 202 336 Z', '#5d4030');
    s += kit.circ(194, 312, 3, '#ffd76a');

    // Departure board and platform sign.
    s += kit.line(308, 206, 308, 232, '#3a2c22', 3.4);
    s += kit.rect(252, 232, 112, 54, '#1d2b3a', 5);
    s += kit.text(308, 254, A('departure-board') ? 'ARANG 06.45' : 'ARANG 06.15', 15.5, '#ffd76a');
    s += kit.text(308, 274, 'LAYAR 07.02', 15.5, '#a8dadc');
    s += kit.line(334, 150, 334, 176, '#3a2c22', 3.4);
    s += kit.sign(300, 176, 68, 30, A('platform-sign') ? 'PERON 3' : 'PERON 2', '#c0392b', '#fdf3d8', 17);

    // The 06.15 to Arang, teal and gold, passengers at the windows.
    s += kit.rect(372, 196, 228, 128, '#1d7a8c', 12);
    s += kit.rect(372, 196, 228, 18, '#145866', 9);
    s += kit.rect(372, 292, 228, 12, '#e9c46a');
    s += kit.rect(372, 304, 228, 20, '#145866');
    const passengers = [
      { x: 404, skin: '#c68850', hair: '#2b2118' },
      { x: 462, skin: '#a06a3c', hair: '#2b2118' },
      { x: 520, skin: '#d9a066', hair: '#4a3220' },
      { x: 572, skin: '#c68850', hair: '#d8d3c8' },
    ];
    passengers.forEach((p, i) => {
      s += kit.rect(p.x - 21, 224, 42, 52, '#264653', 7);
      s += kit.rect(p.x - 17, 228, 34, 44, '#cfeef5', 5);
      s += kit.circ(p.x, 252, 12, p.skin);
      s += kit.path(`M ${p.x - 12} 250 A 12 12 0 0 1 ${p.x + 12} 250 Q ${p.x} 240 ${p.x - 12} 250 Z`, p.hair);
      s += kit.poly(
        [
          [p.x - 13, 276],
          [p.x + 13, 276],
          [p.x + 9, 258],
          [p.x - 9, 258],
        ],
        ['#e63946', '#ffd76a', '#7b4a9e', '#2a9d8f'][i],
      );
      if (i === 2 && !A('passenger-hat')) {
        s += kit.ell(p.x, 241, 17, 4.5, '#e9c46a');
        s += kit.path(`M ${p.x - 10} 241 A 10 10 0 0 1 ${p.x + 10} 241 Z`, '#e9c46a');
      }
    });
    s += kit.text(470, 326, A('train-number') ? '09' : '08', 21, '#fdf3d8');
    s += kit.text(548, 326, 'ARANG', 14, '#fdf3d8');
    for (const wx of [408, 452, 540, 580]) {
      s += kit.circ(wx, 338, 15, '#26221f');
      s += kit.circ(wx, 338, 6, '#8d99ae');
    }
    s += kit.rect(360, 350, 240, 5, '#5d5244');
    s += kit.rect(360, 358, 240, 4, '#8d99ae');

    // Platform, safety line and tile seams.
    s += kit.rect(0, 336, 600, 114, '#cbb59a');
    s += kit.rect(0, 336, 600, 8, '#b39a7a');
    s += kit.rect(0, 356, 600, 6, '#e9c46a');
    for (let x = 30; x < 600; x += 60) s += kit.line(x, 366, x - 12, 450, 'rgba(0,0,0,0.13)', 2.4);
    s += kit.groundSpeckle(71, 368, 36, 'rgba(90,64,40,0.16)');

    // Bench with somebody's newspaper, luggage trolley, flower pots.
    s += kit.bench(28, 446, 96, '#7a5230');
    if (!A('bench-newspaper')) {
      s += `<g transform="rotate(-7 75 420)">${kit.rect(56, 412, 38, 15, '#fdf6e0', 2)}${kit.line(60, 417, 90, 417, '#8d99ae', 2)}${kit.line(60, 422, 84, 422, '#8d99ae', 2)}</g>`;
    }
    s += kit.crate(408, 446, 48, '#a9744f', null);
    s += kit.crate(416, 414, 36, '#8a5a33', null);
    s += kit.line(456, 446, 478, 398, '#4a4238', 4);
    s += kit.circ(420, 448, 6, '#26221f');
    s += kit.circ(448, 448, 6, '#26221f');
    s += kit.pot(330, 448, 0.9, '#b5502f', '#2e7d4f', '#e63946');
    s += kit.pot(524, 448, 0.95, '#264653', '#2e7d4f', A('platform-flowers') ? '#8e44ad' : '#ff8fab');
    s += kit.lampPost(196, 446, 96, false);

    // Pak Hadi waves the train in; Lestari waits with her stickered suitcase.
    s += kit.person(120, 444, 98, {
      shirt: '#264653',
      pants: '#1d2b3a',
      hat: A('hadi-cap') ? null : 'cap',
      hatColour: '#1d2b3a',
      pose: 'wave',
    });
    s += kit.circ(120, 404, 3, '#ffd76a');
    s += kit.circ(120, 414, 3, '#ffd76a');
    s += kit.person(238, 444, 92, {
      dress: '#e9a13b',
      hairStyle: 'long',
      pose: 'hold',
    });
    s += kit.rect(268, 402, 38, 44, '#8a5a33', 5);
    s += kit.rect(268, 420, 38, 6, '#6b4226');
    s += kit.line(280, 402, 280, 392, '#3a2c22', 3.4);
    s += kit.line(294, 402, 294, 392, '#3a2c22', 3.4);
    s += kit.line(280, 392, 294, 392, '#3a2c22', 3.4);
    if (!A('suitcase-sticker')) {
      s += kit.circ(286, 414, 8, '#e63946');
      s += kit.text(286, 418, '★', 11, '#fdf3d8');
    }

    // Pigeons working the platform for crumbs.
    s += kit.pigeon(150, 448, 0.95);
    s += kit.pigeon(178, 440, 0.85, '#a8b2c1');
    s += kit.pigeon(462, 448, 0.9);
    if (!A('fourth-pigeon')) s += kit.pigeon(490, 440, 0.85, '#7d8ca3');
    return s;
  },
};
