// Draws every product as an SVG in public/images/products. Run: npm run draw
// Lettering is converted to outlines so it looks the same on every machine.
const fs = require('node:fs');
const path = require('node:path');
const opentype = require('opentype.js');

const out = path.join(__dirname, '..', 'public', 'images', 'products');
const fontDir = path.dirname(require.resolve('@fontsource/overpass/package.json'));
const font = (weight) => {
  const b = fs.readFileSync(path.join(fontDir, 'files', `overpass-latin-${weight}-normal.woff`));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};
const fonts = { 700: font(700), 900: font(900) };

const n = (v) => Math.round(v * 10) / 10;
const INK = '#1d2124';
const WHITE = '#f7f8f6';

// ---- color helpers
const mix = (hex, target, amount) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [a, b] = [p(hex), p(target)];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('')}`;
};
const dark = (c, a = 0.25) => mix(c, '#000000', a);
const light = (c, a = 0.25) => mix(c, '#ffffff', a);

// ---- primitives
const rect = (x, y, w, h, r, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" ${extra}/>`;
const circle = (x, y, r, fill, extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, stroke, w = 2, extra = '') => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" fill="none" ${extra}/>`;
const curve = (d, stroke, w = 2, extra = '') => `<path d="${d}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`;
const shape = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const each = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');

function text(str, x, y, size, fill = WHITE, { anchor = 'start', weight = 700, track = 0 } = {}) {
  const f = fonts[weight];
  const opts = { letterSpacing: track };
  const width = f.getAdvanceWidth(str, size, opts);
  const left = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  return `<path fill="${fill}" d="${f.getPath(str, left, y, size, opts).toPathData(1)}"/>`;
}
const label = (str, x, y, fill, size = 9) => text(str, x, y, size, fill, { anchor: 'middle' });

function knob(x, y, r, { angle = 0, cap = '#2b3034', mark = WHITE, scale = null } = {}) {
  const at = (deg, d) => [x + Math.sin((deg * Math.PI) / 180) * d, y - Math.cos((deg * Math.PI) / 180) * d];
  const ticks = scale ? each(11, (i) => {
    const deg = -135 + i * 27;
    return line(...at(deg, r + 4), ...at(deg, r + 8), scale, 1.4);
  }) : '';
  return ticks
    + circle(x, y + r * 0.16, r, '#000', 'opacity=".28"')
    + circle(x, y, r, dark(cap, 0.3))
    + circle(x, y, r * 0.8, cap)
    + circle(x, y - r * 0.04, r * 0.66, light(cap, 0.09))
    + line(...at(angle, r * 0.25), ...at(angle, r * 0.88), mark, Math.max(2, r * 0.15));
}

function keys(x, y, w, h, whites, start = 0) {
  const kw = w / whites;
  const hasBlack = [true, true, false, true, true, true, false]; // C D E F G A B
  const white = each(whites, (i) => rect(x + i * kw + 0.6, y, kw - 1.2, h, 2.5, '#f4f4ef')
    + rect(x + i * kw + 0.6, y + h - 7, kw - 1.2, 7, 2.5, '#d4d6d0'));
  const black = each(whites - 1, (i) => (hasBlack[(i + start) % 7]
    ? rect(x + (i + 1) * kw - kw * 0.3, y, kw * 0.6, h * 0.62, 2, INK)
      + rect(x + (i + 1) * kw - kw * 0.2, y, kw * 0.4, h * 0.55, 2, '#3a4045')
    : ''));
  return rect(x - 3, y - 4, w + 6, h + 8, 3, '#121416') + white + rect(x, y, w, 5, 0, '#000', 'opacity=".3"') + black;
}

const slider = (x, y, h, pos, cap = WHITE, scale = null) => (scale
  ? each(6, (i) => line(x - 11, y + (h / 5) * i, x + 11, y + (h / 5) * i, scale, 1.1, 'opacity=".6"')) : '')
  + rect(x - 2.5, y - 3, 5, h + 6, 2.5, '#0c0e0f')
  + rect(x - 10, y + h * pos - 8, 20, 18, 3, '#000', 'opacity=".28"')
  + rect(x - 10, y + h * pos - 10, 20, 18, 3, cap)
  + line(x - 7, y + h * pos - 1, x + 7, y + h * pos - 1, dark(cap, 0.55), 2);

const led = (x, y, color, r = 4) => circle(x, y, r + 1.5, '#0c0e0f') + circle(x, y, r, color) + circle(x - r * 0.3, y - r * 0.3, r * 0.35, '#fff', 'opacity=".75"');
const jack = (x, y, r = 10) => circle(x, y, r, '#9ca3a6') + circle(x, y, r * 0.78, '#cfd4d5') + circle(x, y, r * 0.5, '#0c0e0f');
const pad = (x, y, w, h, fill, r = 6) => rect(x, y + 4, w, h, r, '#000', 'opacity=".3"') + rect(x, y, w, h, r, fill) + rect(x + 3, y + 3, w - 6, h * 0.4, Math.max(1, r - 2), '#fff', 'opacity=".14"');
const screw = (x, y, r = 5) => circle(x, y, r, '#8e9598') + circle(x, y, r * 0.75, '#b9bfc1') + line(x - r * 0.5, y - r * 0.3, x + r * 0.5, y + r * 0.3, '#5c6366', 1.5);
const stomp = (x, y, r = 24) => circle(x, y + 4, r + 5, '#000', 'opacity=".25"')
  + circle(x, y, r + 4, '#7d8588') + circle(x, y, r, '#b8bfc1') + circle(x, y, r * 0.78, '#dde1e1') + circle(x - r * 0.15, y - r * 0.18, r * 0.5, '#f2f4f3');
const screen = (x, y, w, h, inner, bg = '#10201d') => rect(x - 5, y - 5, w + 10, h + 10, 6, '#0c0e0f') + rect(x, y, w, h, 3, bg) + inner;
const wave = (x, y, w, h, fn, stroke, sw = 2.5) => curve(`M${Array.from({ length: 61 }, (_, i) => `${n(x + (w * i) / 60)} ${n(y - fn(i / 60) * h)}`).join('L')}`, stroke, sw);

// A box seen from above, with its front edge showing.
const box = (x, y, w, h, r, color, lip = 12) => rect(x, y, w, h, r, dark(color, 0.42)) + rect(x, y, w, h - lip, r, color)
  + rect(x + 2, y + 2, w - 4, 3, 1.5, '#fff', 'opacity=".28"');

const diamond = (x, y, r, fill) => shape(`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`, fill);

// ---- keyboards share a chassis
function keyboard({ w, h, color, whites, name, sub, ink = WHITE, cheek = null, panel }) {
  const side = cheek ? 20 : 0;
  const keyTop = h * 0.5;
  const keyH = h * 0.5 - 24;
  const wheels = w > 700 ? 74 : 58;
  const wx = side + 16;
  const body = box(side, 0, w - side * 2, h, 9, color);
  const ends = cheek ? [0, w - side].map((x) => box(x, -4, side, h + 8, 5, cheek, 14)
    + each(3, (i) => line(x + 5 + i * 5, 8, x + 5 + i * 5, h - 20, dark(cheek, 0.2), 1, 'opacity=".6"'))).join('') : '';
  const wheel = (x) => rect(x, keyTop + 6, 17, keyH * 0.66, 5, '#0c0e0f') + rect(x + 3, keyTop + 12, 11, keyH * 0.66 - 12, 3, '#4b5256')
    + each(6, (i) => line(x + 4, keyTop + 18 + i * 9, x + 13, keyTop + 18 + i * 9, '#24292c', 1.6));
  return {
    w, h: h + (cheek ? 6 : 0), top: cheek ? -5 : 0,
    svg: body + ends + wheel(wx) + wheel(wx + 23)
      + keys(wx + wheels - 14, keyTop, w - side - 14 - (wx + wheels - 14), keyH, whites)
      + text(name, wx, 36, 25, ink, { weight: 900 }) + (sub ? text(sub, wx, 52, 10, ink) : '')
      + panel({ left: wx, right: w - side - 16, bottom: keyTop - 12, ink }),
  };
}

// ---- stompboxes share a chassis
function pedal({ w = 250, h = 410, color, name, knobs, ink = WHITE, cap, mark, art = '', ledColor = '#ff4b3e', stomps = [0.5] }) {
  const gap = w / knobs.length;
  const size = name.length > 8 ? 33 : 41;
  return {
    w: w + 36, h, left: -18,
    svg: each(2, (i) => rect(i ? w - 2 : -16, 112, 18, 34, 3, '#8e9598') + rect(i ? w + 8 : -16, 116, 8, 26, 2, '#c4cacb'))
      + box(0, 0, w, h, 18, color, 14) + art
      + screw(17, 17) + screw(w - 17, 17) + screw(17, h - 31) + screw(w - 17, h - 31)
      + knobs.map(([lab, angle], i) => knob(gap * (i + 0.5), 64, knobs.length > 2 ? 25 : 31, { angle, scale: ink, cap, mark })
        + label(lab, gap * (i + 0.5), 115, ink, 12)).join('')
      + text(name, w / 2, 243, size, ink, { anchor: 'middle', weight: 900 })
      + stomps.map((s) => led(w * s, 276, ledColor, 5) + stomp(w * s, 336, 25)).join(''),
  };
}

const draw = {
  'hydroplane-61': () => keyboard({
    w: 1000, h: 330, color: '#0f5f86', whites: 36, name: 'Hydroplane 61', sub: 'EIGHT VOICE POLYPHONIC', cheek: '#8a5a35',
    panel: ({ left, ink }) => {
      const angles = [-60, 20, 95, -110, 45, -20, 70, 120, -80, 10];
      return each(10, (i) => knob(left + 250 + i * 44, 38, 14, { angle: angles[i], scale: ink }) + label(['TUNE', 'SHAPE', 'SYNC', 'DETUNE', 'NOISE', 'CUTOFF', 'RES', 'ENV', 'RATE', 'DEPTH'][i], left + 250 + i * 44, 71, ink))
        + each(8, (i) => slider(left + 250 + i * 32, 92, 44, [0.1, 0.6, 0.35, 0.8, 0.2, 0.5, 0.15, 0.7][i], i < 4 ? WHITE : '#ffcd00', ink))
        + each(8, (i) => pad(left + 8 + i * 27, 78, 22, 20, i === 2 ? '#ffcd00' : '#e7eae8', 3) + pad(left + 8 + i * 27, 108, 22, 20, '#33627a', 3))
        + screen(left + 532, 88, 150, 52, wave(left + 542, 114, 130, 17, (t) => Math.sin(t * 19) * (1 - t * 0.5), '#7fe3ff'), '#08212d')
        + knob(left + 738, 112, 24, { angle: 40, scale: ink, cap: '#e7eae8', mark: INK })
        + each(4, (i) => knob(left + 712 + i * 52, 38, 14, { angle: -40 + i * 35, scale: ink }) + label(['CHORUS', 'WIDTH', 'GLIDE', 'VOLUME'][i], left + 712 + i * 52, 71, ink))
        + each(4, (i) => pad(left + 790 + i * 31, 102, 25, 25, ['#f47b20', '#e7eae8', '#e7eae8', '#e7eae8'][i], 4));
    },
  }),
  drizzle: () => keyboard({
    w: 560, h: 300, color: '#f0c419', whites: 15, name: 'Drizzle', sub: 'MONO SYNTH', ink: INK,
    panel: ({ left, ink }) => each(5, (i) => knob(left + 172 + i * 72, 46, 22, { angle: [-70, 30, 100, -20, 60][i], scale: ink }) + label(['PITCH', 'CUTOFF', 'RES', 'DECAY', 'VOLUME'][i], left + 172 + i * 72, 92, ink, 11))
      + each(3, (i) => pad(left + 2 + i * 40, 84, 32, 24, i ? '#fff8dc' : '#0f5f86', 4))
      + curve(`M${left + 8} 125h8v-8h8v8h8`, ink, 2) + curve(`M${left + 47} 125l11-8v8l11-8v8`, ink, 2) + curve(`M${left + 86} 125l7-8l7 8l7-8`, ink, 2)
      + each(11, (i) => led(left + 178 + i * 28, 120, i < 4 ? '#ff4b3e' : '#7a6613', 3)),
  }),
  'black-ice': () => keyboard({
    w: 880, h: 330, color: '#23292e', whites: 29, name: 'Black Ice', sub: 'WAVETABLE SYNTHESIZER',
    panel: ({ left, ink }) => screen(left + 300, 20, 236, 118,
      each(7, (i) => wave(left + 312 + i * 5, 118 - i * 11, 182, 20, (t) => Math.sin(t * 6.28 * (1 + i * 0.35)) * Math.sin(t * 3.14), mix('#1d5c74', '#d8f6ff', i / 6), 2)), '#071318')
      + each(4, (i) => knob(left + 24 + i * 66, 98, 18, { angle: -90 + i * 44, scale: '#8fa0a8', cap: '#4b555b' }) + label(['OCTAVE', 'TUNE', 'GLIDE', 'DRIFT'][i], left + 24 + i * 66, 134, ink))
      + each(8, (i) => knob(left + 584 + (i % 4) * 62, i < 4 ? 40 : 106, 17, { angle: 110 - i * 31, scale: '#8fa0a8', cap: i === 0 ? '#bfeaf7' : '#4b555b', mark: i === 0 ? INK : WHITE }) + label(['MORPH', 'BEND', 'CUTOFF', 'RES', 'ATTACK', 'DECAY', 'SPACE', 'LEVEL'][i], left + 584 + (i % 4) * 62, i < 4 ? 74 : 140, ink)),
  }),
  'low-shoulder': () => keyboard({
    w: 700, h: 310, color: '#c8472b', whites: 22, name: 'Low Shoulder', sub: 'BASS SYNTHESIZER', cheek: '#26292b',
    panel: ({ left, ink }) => knob(left + 246, 68, 38, { angle: 75, scale: ink, cap: '#f4f4ef', mark: INK }) + label('DRIVE', left + 246, 130, ink, 12)
      + each(6, (i) => knob(left + 336 + (i % 3) * 64, i < 3 ? 38 : 100, 17, { angle: -100 + i * 40, scale: ink }) + label(['OSC 1', 'OSC 2', 'SUB', 'CUTOFF', 'RES', 'DECAY'][i], left + 336 + (i % 3) * 64, i < 3 ? 72 : 134, ink))
      + each(4, (i) => slider(left + 530 + i * 30, 30, 84, [0.2, 0.75, 0.45, 0.6][i], WHITE, ink))
      + each(4, (i) => pad(left + 2 + i * 42, 84, 34, 28, i === 1 ? '#ffcd00' : '#26292b', 4)),
  }),
  'fog-line': () => keyboard({
    w: 880, h: 310, color: '#b9c4c3', whites: 29, name: 'Fog Line', sub: 'STRINGS  CHOIR  ORGAN', ink: '#24363a', cheek: '#6b4429',
    panel: ({ left, ink }) => each(12, (i) => rect(left + 214 + i * 37, 26, 29, 58, 4, '#000', 'opacity=".22"') + rect(left + 214 + i * 37, 22, 29, 58, 4, ['#f7f8f6', '#f7f8f6', '#f7f8f6', '#f7f8f6', '#6f9ea6', '#6f9ea6', '#6f9ea6', '#6f9ea6', '#24363a', '#24363a', '#24363a', '#24363a'][i]) + led(left + 228.5 + i * 37, 34, [0, 2, 5, 9].includes(i) ? '#ff4b3e' : '#5a2a26', 3))
      + label('STRINGS', left + 284, 102, ink, 11) + label('CHOIR', left + 432, 102, ink, 11) + label('ORGAN', left + 580, 102, ink, 11)
      + each(4, (i) => slider(left + 694 + i * 34, 28, 82, [0.3, 0.55, 0.2, 0.7][i], '#24363a', ink))
      + each(3, (i) => knob(left + 20 + i * 54, 96, 17, { angle: -50 + i * 60, scale: ink, cap: '#24363a' })),
  }),
  detour: () => {
    const cols = ['#f47b20', '#ffcd00', '#2f7de1', '#e5484d'];
    const jx = (i) => 452 + (i % 4) * 44;
    const jy = (i) => 46 + Math.floor(i / 4) * 38;
    const cable = (a, b, c, drop) => curve(`M${jx(a)} ${jy(a)}C${jx(a)} ${jy(a) + drop} ${jx(b)} ${jy(b) + drop} ${jx(b)} ${jy(b)}`, dark(c, 0.3), 9) + curve(`M${jx(a)} ${jy(a)}C${jx(a)} ${jy(a) + drop} ${jx(b)} ${jy(b) + drop} ${jx(b)} ${jy(b)}`, c, 6)
      + circle(jx(a), jy(a), 8, c) + circle(jx(b), jy(b), 8, c);
    return {
      w: 640, h: 360,
      svg: box(0, 0, 640, 360, 8, '#e9ecea') + rect(424, 18, 198, 312, 6, INK)
        + text('Detour', 24, 48, 34, INK, { weight: 900 }) + shape('M160 24h52v-12l26 21l-26 21v-12h-52z', '#f47b20')
        + each(10, (i) => knob(54 + (i % 5) * 80, i < 5 ? 110 : 200, i === 2 ? 27 : 21, { angle: -120 + i * 27, scale: INK, cap: i === 2 ? '#f47b20' : '#2b3034' }) + label(['PITCH 1', 'PITCH 2', 'CUTOFF', 'RES', 'DRIVE', 'ATTACK', 'DECAY', 'RATE', 'DEPTH', 'LEVEL'][i], 54 + (i % 5) * 80, i < 5 ? 155 : 243, INK, 11))
        + each(8, (i) => pad(26 + i * 48, 272, 38, 40, [0, 3, 5].includes(i) ? '#f47b20' : '#c5cbc9', 5))
        + each(32, (i) => jack(jx(i), jy(i), 10))
        + cable(1, 14, cols[0], 70) + cable(4, 23, cols[1], 80) + cable(10, 16, cols[2], 60) + cable(19, 29, cols[3], 50),
    };
  },
  'rumble-strip': () => ({
    w: 460, h: 300,
    svg: box(0, 0, 460, 300, 12, '#3a4045', 14) + each(15, (i) => rect(22 + i * 28, 232, 16, 36, 4, '#23282b') + rect(22 + i * 28, 232, 16, 5, 2, '#5b6469'))
      + text('Rumble Strip', 24, 48, 31, WHITE, { weight: 900 }) + text('SUB BASS MODULE', 25, 66, 11, '#ffcd00')
      + knob(112, 146, 52, { angle: -35, cap: '#ffcd00', mark: INK, scale: WHITE }) + label('LOW', 112, 219, WHITE, 13)
      + each(4, (i) => knob(232 + (i % 2) * 74, i < 2 ? 108 : 180, 20, { angle: -80 + i * 55, scale: WHITE, cap: '#171a1c' }) + label(['SHAPE', 'DECAY', 'GLIDE', 'LEVEL'][i], 232 + (i % 2) * 74, i < 2 ? 148 : 220, WHITE, 11))
      + each(3, (i) => jack(408, 62 + i * 52, 14)) + led(370, 42, '#ff4b3e', 5),
  }),

  'pothole-8': () => ({
    w: 700, h: 400,
    svg: box(0, 0, 700, 400, 12, '#2c3135', 14) + rect(18, 18, 664, 226, 6, '#3d4449')
      + text('Pothole-8', 34, 58, 35, '#f47b20', { weight: 900 }) + text('RHYTHM MACHINE', 35, 76, 11, WHITE)
      + screen(520, 34, 144, 44, text('120.0', 592, 68, 34, '#ff5a3c', { anchor: 'middle' }), '#240a06')
      + each(8, (i) => {
        const x = 66 + i * 81;
        return knob(x, 118, 17, { angle: -100 + ((i * 67) % 200), scale: WHITE, cap: '#f47b20', mark: INK }) + knob(x, 176, 17, { angle: 90 - ((i * 83) % 180), scale: WHITE, cap: '#e7eae8', mark: INK })
          + label(['KICK', 'SNARE', 'CLAP', 'TOM L', 'TOM H', 'RIM', 'HAT C', 'HAT O'][i], x, 222, WHITE, 12);
      })
      + each(16, (i) => {
        const colors = ['#e5484d', '#f47b20', '#ffcd00', '#f4f4ef'];
        const on = [0, 3, 6, 10, 12].includes(i);
        return pad(20 + i * 41.6, 290, 35, 66, colors[Math.floor(i / 4)], 5) + led(37.5 + i * 41.6, 272, on ? '#ff4b3e' : '#4b1e1a', 4);
      }),
  }),
  crosswalk: () => ({
    w: 700, h: 360,
    svg: box(0, 0, 700, 360, 10, '#454d52', 14) + text('Crosswalk', 24, 50, 33, WHITE, { weight: 900 })
      + each(4, (i) => knob(440 + i * 66, 40, 18, { angle: -60 + i * 40, scale: WHITE, cap: '#171a1c' }))
      + text('STEP SEQUENCER', 212, 47, 11, '#ffcd00')
      + each(4, (r) => label(String(r + 1), 30, 118 + r * 58, WHITE, 16)
        + each(16, (i) => pad(52 + i * 39.6, 88 + r * 58, 30, 44, ['1001001000101000', '0000100000001001', '1010101010101010', '0010000100100000'][r][i] === '1' ? '#ffffff' : '#7c878d', 3))),
  }),
  jackhammer: () => ({
    w: 520, h: 520,
    svg: box(0, 0, 520, 520, 16, '#e9ecea', 16) + screen(28, 30, 250, 92, each(42, (i) => { const a = Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.31)) * 36 + 3; return rect(36 + i * 5.6, 76 - a, 3.4, a * 2, 1, i < 18 ? '#ffcd00' : '#7a8b8f'); }), '#10181a')
      + knob(336, 76, 33, { angle: 30, scale: INK }) + knob(428, 56, 17, { angle: -40, scale: INK }) + knob(482, 56, 17, { angle: 70, scale: INK })
      + text('Jackhammer', 398, 112, 19, INK, { weight: 900 })
      + each(16, (i) => pad(28 + (i % 4) * 92, 146 + Math.floor(i / 4) * 87, 82, 76, i === 5 ? '#ffcd00' : i === 10 ? '#f47b20' : '#2b3034', 7))
      + each(4, (i) => pad(406, 146 + i * 46, 90, 32, i === 0 ? '#e5484d' : '#c5cbc9', 5) + label(['REC', 'CHOP', 'BANK', 'SHIFT'][i], 451, 167 + i * 46, i === 0 ? WHITE : INK, 12))
      + slider(451, 350, 120, 0.35, '#f47b20', INK),
  }),
  hailstorm: () => ({
    w: 300, h: 460,
    svg: box(0, 0, 300, 460, 18, '#dfe6e8', 12) + screen(26, 30, 248, 92, each(40, (i) => circle(38 + ((i * 61) % 226), 40 + ((i * 37) % 72), 1.6 + (i % 4) * 1.1, i % 5 ? '#24363a' : '#24363a', i % 3 ? 'opacity=".55"' : '')), '#a9bfae')
      + text('Hailstorm', 26, 160, 27, INK, { weight: 900 })
      + each(3, (i) => knob(58 + i * 92, 204, 25, { angle: -90 + i * 80, scale: INK, cap: ['#2f7de1', '#2b3034', '#2b3034'][i] }) + label(['DENSITY', 'TONE', 'DECAY'][i], 58 + i * 92, 252, INK, 12))
      + each(16, (i) => circle(51 + (i % 4) * 66, 291 + Math.floor(i / 4) * 41, 16, '#000', 'opacity=".2"') + circle(51 + (i % 4) * 66, 288 + Math.floor(i / 4) * 41, 16, [0, 6, 9, 15].includes(i) ? '#2f7de1' : '#8fa0a6')),
  }),

  gutter: () => pedal({
    color: '#4f5d2f', name: 'Gutter', knobs: [['LEVEL', -20], ['SLUDGE', 110], ['TONE', 30]], cap: '#e8dfc4', mark: INK,
    art: rect(28, 142, 194, 54, 4, '#1a1f10') + each(9, (i) => rect(36 + i * 20.6, 148, 13, 42, 3, '#6f8143')) + shape('M28 178c30-12 46 8 80-1s60 8 114-2v21h-194z', '#a6bf3f'),
  }),
  'storm-drain': () => pedal({
    color: '#22506b', name: 'Storm Drain', knobs: [['DEPTH', 60], ['DECAY', 120], ['MIX', -10]],
    art: each(5, (i) => shape(`M${125 - 66 + i * 12} 200a${66 - i * 12} ${58 - i * 10.5} 0 0 1 ${132 - i * 24} 0z`, mix('#5f9dbb', '#071a24', i / 4))),
  }),
  'u-turn': () => pedal({
    color: '#f4f4ef', name: 'U-Turn', ink: INK, knobs: [['TIME', -70], ['REPEATS', 20], ['MIX', 80]],
    art: curve('M154 198v-28a29 29 0 0 0-58 0v12', INK, 14) + shape('M74 176h44l-22 25z', INK),
  }),
  'oil-slick': () => pedal({
    color: '#2a2438', name: 'Oil Slick', knobs: [['SPEED', -90], ['WIDTH', 40], ['SWIRL', 100]], cap: '#e7eae8', mark: INK,
    art: ['#7a3fa0', '#2f7de1', '#19a7a0', '#8cc63f', '#ffcd00', '#f0567a'].map((c, i) => shape(`M${36 + i * 11} 172c${4} ${-34 + i * 5} ${56 - i * 6} ${-38 + i * 5} ${94 - i * 11} ${-30 + i * 4}s${78 - i * 9} ${4} ${80 - i * 10} ${30 - i * 4}s${-40 + i * 4} ${36 - i * 5} ${-88 + i * 10} ${31 - i * 4}s${-88 + i * 9} ${-4} ${-86 + i * 9} ${-31 + i * 4}z`, c)).join(''),
  }),
  'speed-bump': () => pedal({
    color: '#2b3034', name: 'Speed Bump', ink: '#ffcd00', cap: '#ffcd00', mark: INK, knobs: [['SQUASH', 45], ['BLEND', 0], ['LEVEL', 70]],
    art: shape('M30 198c34 0 44-46 95-46s61 46 95 46z', '#ffcd00') + each(4, (i) => shape(`M${72 + i * 30} ${[173, 157, 157, 173][i]}l12 ${[-9, -4, 4, 9][i]}l-4 34h-12z`, '#2b3034')),
  }),
  wiper: () => pedal({
    color: '#86c5da', name: 'Wiper', ink: INK, knobs: [['RATE', -40], ['DEPTH', 90], ['SHAPE', -110]],
    art: shape('M40 200a88 70 0 0 1 170 0z', '#e9f6fa') + each(3, (i) => line(125, 200, 72 + i * 53, [156, 138, 156][i], INK, i === 2 ? 7 : 3, i === 2 ? '' : 'opacity=".25"')) + circle(125, 198, 8, INK),
  }),
  jaywalker: () => pedal({
    w: 340, color: '#d63b3b', name: 'Jaywalker', stomps: [0.26, 0.74], knobs: [['LOOP', 30], ['DUB', -60], ['LEVEL', 80]], ledColor: '#ffcd00',
    art: each(7, (i) => rect(46 + i * 37, 142, 22, 56, 2, WHITE)) + curve('M40 192C110 120 190 214 300 148', INK, 5, 'stroke-dasharray="1 13"'),
  }),

  'cloverleaf-12': () => ({
    w: 760, h: 560,
    svg: box(0, 0, 760, 560, 10, '#2d3a44', 16) + rect(16, 16, 728, 40, 4, '#1a2329') + text('Cloverleaf 12', 30, 45, 27, WHITE, { weight: 900 })
      + each(4, (i) => circle(698 + (i % 2) * 15, 29 + Math.floor(i / 2) * 15, 7, 'none', 'stroke="#35b27d" stroke-width="4"'))
      + each(13, (i) => {
        const x = 46 + i * 55.6;
        const main = i === 12;
        return (i ? line(x - 27.8, 68, x - 27.8, 532, '#1a2329', 2) : '')
          + jack(x, 86, 11)
          + each(6, (r) => knob(x, 124 + r * 36, 12, { angle: ((i * 53 + r * 71) % 220) - 110, cap: ['#e7eae8', '#35b27d', '#35b27d', '#35b27d', '#2f7de1', '#2f7de1'][r], mark: r ? WHITE : INK }))
          + pad(x - 11, 338, 22, 14, (i * 7) % 5 === 0 ? '#ff4b3e' : '#66757f', 3)
          + slider(x, 374, 128, [0.3, 0.45, 0.35, 0.6, 0.25, 0.5, 0.7, 0.4, 0.55, 0.3, 0.65, 0.8, 0.2][i], main ? '#ff4b3e' : WHITE, '#7c8b95')
          + label(main ? 'MAIN' : String(i + 1), x, 529, WHITE, 12);
      }),
  }),
  'merge-4': () => ({
    w: 480, h: 320,
    svg: box(0, 0, 480, 320, 14, '#2f7de1', 14) + text('Merge 4', 26, 52, 34, WHITE, { weight: 900 })
      + curve('M300 26c40 0 34 19 74 19M300 64c40 0 34-19 74-19h74', WHITE, 6)
      + each(5, (i) => {
        const x = 58 + i * 91;
        return knob(x, 124, 19, { angle: -60 + i * 33, scale: WHITE, cap: '#133a6d' }) + knob(x, 204, i === 4 ? 32 : 27, { angle: -20 + i * 26, scale: WHITE, cap: i === 4 ? '#ffcd00' : '#f4f4ef', mark: INK })
          + label(i === 4 ? 'OUT' : String(i + 1), x, 270, WHITE, 16);
      }),
  }),
  'on-ramp': () => ({
    w: 560, h: 210,
    svg: rect(34, 190, 60, 20, 4, INK) + rect(466, 190, 60, 20, 4, INK) + box(0, 0, 560, 198, 14, '#00694b', 8)
      + each(2, (i) => circle(76 + i * 116, 116, 42, '#0c0e0f') + circle(76 + i * 116, 116, 37, '#3a4045') + circle(76 + i * 116, 116, 13, '#0c0e0f') + each(3, (k) => circle(76 + i * 116 + [-21, 21, 0][k], 116 + [-9, -9, 23][k], 5, '#0c0e0f')))
      + text('On-Ramp', 28, 50, 29, WHITE, { weight: 900 })
      + each(2, (i) => knob(276 + i * 68, 112, 22, { angle: -30 + i * 60, scale: WHITE, cap: '#e7eae8', mark: INK }) + label(`GAIN ${i + 1}`, 276 + i * 68, 157, WHITE, 11) + led(276 + i * 68, 66, i ? '#2a5c48' : '#8cff7a', 4))
      + knob(444, 100, 46, { angle: 50, scale: WHITE }) + label('PHONES', 444, 168, WHITE, 12) + jack(522, 150, 14),
  }),
  tollbooth: () => ({
    w: 320, h: 400,
    svg: rect(14, 388, 44, 12, 3, INK) + rect(262, 388, 44, 12, 3, INK) + box(0, 0, 320, 392, 10, '#f4f4ef', 14)
      + shape('M0 10a10 10 0 0 1 10-10h300a10 10 0 0 1 10 10v66h-320z', INK) + text('Tollbooth', 160, 52, 35, WHITE, { anchor: 'middle', weight: 900 })
      + jack(84, 142, 27) + label('INPUT', 84, 192, INK, 13) + jack(84, 250, 27) + label('THRU', 84, 300, INK, 13)
      + circle(222, 170, 50, '#8e9598') + circle(222, 170, 43, '#23282b') + each(3, (k) => circle(222 + [-19, 19, 0][k], 170 + [-9, -9, 21][k], 6, '#d8dcdc')) + label('OUTPUT', 222, 242, INK, 13)
      + each(2, (i) => rect(184 + i * 48, 254, 26, 46, 5, INK) + rect(188 + i * 48, i ? 258 : 278, 18, 18, 3, '#e5484d') + label(['LIFT', 'PAD'][i], 197 + i * 48, 316, INK, 11))
      + `<g transform="rotate(-3 12 360)">${rect(12, 350, 296, 17, 3, '#e5484d')}${each(6, (i) => shape(`M${34 + i * 46} 350h22l-12 17h-22z`, WHITE))}</g>`,
  }),

  curbside: () => ({
    w: 560, h: 420,
    svg: each(2, (i) => `<g transform="translate(${i * 300} 0)">${box(0, 0, 260, 420, 10, '#33393d', 12)}${rect(10, 10, 240, 386, 6, '#262b2e')}${
      circle(130, 98, 50, '#171a1c')}${circle(130, 98, 34, '#c9ced0')}${circle(130, 98, 26, '#e7eae8')}${circle(122, 90, 9, '#fff')}${
      circle(130, 266, 100, '#171a1c')}${circle(130, 266, 88, '#0c0e0f')}${circle(130, 266, 78, '#ffcd00')}${circle(130, 266, 64, '#e8b900')}${circle(130, 266, 30, '#171a1c')}${circle(122, 256, 10, '#4b5256')}${
      screw(24, 24)}${screw(236, 24)}${led(130, 386, '#8cff7a', 3)}</g>`),
  }),
  'quiet-zone': () => ({
    w: 460, h: 460,
    svg: curve('M66 290V214a164 164 0 0 1 328 0v76', '#14539a', 34) + curve('M66 250v-36a164 164 0 0 1 328 0v36', '#2f7de1', 8)
      + each(2, (i) => `<g transform="${i ? 'translate(460 0) scale(-1 1)' : ''}">${rect(78, 224, 62, 172, 28, '#171a1c')}${rect(90, 234, 40, 152, 20, '#33393d')}${rect(24, 218, 76, 184, 34, '#14539a')}${rect(34, 232, 50, 156, 25, '#1f69bd')}</g>`)
      + text('QZ', 59, 320, 25, WHITE, { anchor: 'middle', weight: 900 }) + text('QZ', 401, 320, 25, WHITE, { anchor: 'middle', weight: 900 })
      + curve('M62 402c0 44 50 50 88 44s60-22 100 0', INK, 7),
  }),
  barricade: () => {
    const bar = (x1, y1, x2, y2, id) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      return `<clipPath id="${id}">${rect(0, -17, len, 34, 6, '#000')}</clipPath><g transform="translate(${x1} ${y1}) rotate(${n(deg)})" clip-path="url(#${id})">${rect(0, -17, len, 34, 6, WHITE)}${each(Math.ceil(len / 62) + 1, (i) => shape(`M${i * 62 - 20} -17h31l-20 34h-31z`, '#f47b20'))}${rect(0, 9, len, 8, 0, '#000', 'opacity=".16"')}</g>`;
    };
    return {
      w: 600, h: 440,
      svg: bar(110, 400, 490, 46, 'a') + bar(110, 46, 490, 400, 'b') + circle(300, 223, 27, INK) + circle(300, 223, 16, '#8e9598') + circle(300, 223, 7, '#5b6469')
        + rect(40, 18, 150, 30, 8, INK) + rect(410, 18, 150, 30, 8, INK) + rect(30, 400, 170, 32, 8, INK) + rect(400, 400, 170, 32, 8, INK)
        + each(2, (i) => rect(40 + i * 370, 18, 150, 8, 4, '#4b5256')),
    };
  },
  'jumper-cables': () => {
    const colors = ['#e5484d', '#f47b20', '#ffcd00', '#35b27d', '#2f7de1', '#f4f4ef'];
    const plug = (x, y, c, up) => `<g transform="translate(${x} ${y}) scale(1 ${up ? -1 : 1})">${rect(-4, 34, 8, 26, 3, '#c4cacb')}${rect(-2, 56, 4, 10, 2, '#8e9598')}${rect(-11, -6, 22, 44, 6, dark(c, 0.16))}${rect(-11, -6, 8, 44, 4, '#fff', 'opacity=".2"')}</g>`;
    return {
      w: 560, h: 440,
      svg: colors.map((c, i) => {
        const x1 = 50 + i * 92;
        const x2 = 50 + ((i * 2 + 1) % 6) * 92 + (i > 2 ? -26 : 26) * (i % 2 ? 1 : 0.6);
        const d = `M${x1} 80C${x1} ${210 + i * 12} ${n(x2)} ${220 - i * 8} ${n(x2)} 360`;
        return curve(d, dark(c, 0.32), 16) + curve(d, c, 11) + plug(x1, 74, c, true) + plug(n(x2), 366, c, false);
      }).join(''),
    };
  },
};

fs.mkdirSync(out, { recursive: true });
const { products } = require('../src/db/catalog');
for (const { slug, name } of products) {
  const { w, h, svg, left = 0, top = 0 } = draw[slug]();
  const file = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${w} ${h}" width="${w}" height="${h}"><title>${name}</title>${svg}</svg>\n`;
  fs.writeFileSync(path.join(out, `${slug}.svg`), file);
}
console.log(`Drew ${products.length} products`);
