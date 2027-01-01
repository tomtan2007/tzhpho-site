// One set of points, rearranged into a drawing for each project. Every figure is a
// small working model: `draw` says where each dot belongs right now, and the stage
// springs them there, carrying the facets stretched between them. Figures can also be dragged, pressed, or run from the button
// under the drawing. `mode` picks an alternate drawing on the project pages.
import { LIP_FACETS, face, facets, films, oval } from '../data/figures';

export const COUNT = 702; // the most any drawing needs; spare points fade away

// Dots are all one size, so color does the work. HIDE places a corner without a dot.
export const HIDE = -1, INK = 0, GRAY = 1, BLUE = 2, GREEN = 3, CORAL = 4;
export const palette = ['#000000', '#c9cdd4', '#7b9de4', '#82bda1', '#f09c88'];

export interface Scene {
  t: number; // seconds since the page opened
  dt: number; // seconds since the last frame
  since: number; // seconds since this drawing appeared
  mode: string;
  px: number; // eased cursor, -1..1 from the middle of the stage
  py: number;
  near: number; // 1 with the cursor at the centre, 0 when far away
  over: boolean; // the cursor is on the stage
  end: number; // 0..1, how close the page is to its last line
  still: boolean; // reduced motion
}
export interface Point { x: number; y: number } // 0 is the middle, 1 the nearer edge, y down
export type Put = (i: number, x: number, y: number, tone: number) => void;
// Fills a polygon between points already placed. `key` names it from frame to frame so
// its color can ease; `shade` runs from 0 (white) to 1 (the full color).
export type Poly = (key: number, points: readonly number[], tone: number, shade: number) => void;
export interface Figure {
  draw(s: Scene, put: Put, poly: Poly): void;
  blend?(mode: string): boolean; // let overlapping polygons mix
  enter?(mode: string): void;
  note(s: Scene): string;
  action?(mode: string): string; // label for the button; empty hides it
  press?(): void; // the button, or a click on the drawing
  drag?(p: Point, from: Point, phase: 'start' | 'move' | 'end'): void;
}

const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const c = clamp(v); return c * c * (3 - 2 * c); };
const now = () => performance.now() / 1000;

// A steady pseudo-random number for facet n, so surfaces glint without flickering.
const grain = (n: number) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
// Two triangles for every cell of a grid of points, `cols` by `rows`, stored row by row.
function mesh(cols: number, rows: number, first = 0): number[][] {
  const out: number[][] = [];
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const a = first + r * cols + c, b = a + 1, d = a + cols, e = d + 1;
    out.push(...((r + c) % 2 ? [[a, b, d], [b, e, d]] : [[a, b, e], [a, e, d]]));
  }
  return out;
}

type Seg = [number, number, number, number];
const SPACE = 0.046; // the usual distance between dots
// Dots along straight segments [x1, y1, x2, y2], as evenly spaced as they fit.
function along(segs: Seg[], space = SPACE): [number, number][] {
  const len = segs.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
  const total = len.reduce((a, b) => a + b, 0), n = Math.round(total / space);
  const out: [number, number][] = [];
  let k = 0, before = 0;
  for (let i = 0; i < n; i++) {
    const at = ((i + 0.5) / n) * total;
    while (k < segs.length - 1 && at > before + len[k]) before += len[k++];
    const f = (at - before) / len[k], [a, b, c, d] = segs[k];
    out.push([a + (c - a) * f, b + (d - b) * f]);
  }
  return out;
}

/* ---------- Home: a camera iris ---------- */
// Opens once when the page loads, follows the cursor, shuts as the page runs out.
const iris: Figure = {
  note: () => '',
  draw(s, put, poly) {
    const B = 7, ROWS = 6, PER = 5, R = 0.88, step = TAU / B;
    const wake = s.still ? 1 : 1 - Math.pow(1 - clamp((s.t - 0.25) / 1.7), 4);
    const idle = s.still ? 0.42 : 0.4 + 0.04 * Math.sin(s.t * 0.6);
    const open = Math.max(0.02, (idle + 0.32 * s.near) * (1 - s.end) * wake);
    const a = R * open, turn = (1 - open) * 1.5;
    // Each blade runs out where the next one's edge meets the rim
    const meet = step - Math.acos(open), far = meet < 0 ? R * Math.cos(meet) : R;
    let i = 0;
    for (let k = 0; k < B; k++) {
      const c = Math.cos(turn + k * step), n = Math.sin(turn + k * step);
      for (let j = 0; j < ROWS; j++) {
        const p = a + (far - a) * (j / (ROWS - 1));
        const edge = Math.sqrt(Math.max(0, R * R - p * p)), lo = -edge;
        const hi = Math.min(edge, Math.max(lo, (a - p * Math.cos(step)) / Math.sin(step)));
        for (let m = 0; m < PER; m++) {
          const u = lo + (hi - lo) * (m / (PER - 1));
          put(i++, p * c - u * n, p * n + u * c, (j === 0 && m < PER - 1) || (m === 0 && j < ROWS - 1) ? INK : HIDE);
        }
      }
    }
    irisMesh.forEach((t, n) => {
      const blade = Math.floor(n / 40), row = Math.floor((n % 40) / 8);
      poly(n, t, BLADES[blade], 0.62 - row * 0.09 + (grain(n) - 0.5) * 0.24);
    });
  },
};
const BLADES = [BLUE, GREEN, CORAL, BLUE, GREEN, CORAL, GREEN];
const irisMesh = Array.from({ length: 7 }, (_, k) => mesh(5, 6, k * 30)).flat();

/* ---------- Tallow: a pill you drag to set a timer ---------- */
const pill = (() => {
  const W = 0.92, H = 0.34, COLS = 25, ROWS = 6;
  const points: [number, number, number][] = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    // The outer columns step around the rounded ends by angle, the rest are even
    const ROUND = 6, e = Math.min(c, COLS - 1 - c), q = ((e + 0.35) / (ROUND + 0.35)) * (TAU / 4);
    const out = e < ROUND ? W - H + H * Math.cos(q) : (W - H) * (1 - (2 * (e - ROUND)) / (COLS - 1 - 2 * ROUND));
    const x = c < COLS / 2 ? -out : out, tall = e < ROUND ? H * Math.sin(q) : H;
    points.push([x, (r / (ROWS - 1) - 0.5) * 2 * tall, r === 0 || r === ROWS - 1 ? INK : HIDE]);
  }
  const tris = mesh(COLS, ROWS).map((t) => ({ t, at: (t.reduce((sum, i) => sum + points[i][0], 0) / 3 / W + 1) / 2 }));
  return { W, points, tris };
})();
// An invented week: [day, start hour, length in hours, subject color]
const week: [number, number, number, number][] = [[0, 13, 2, BLUE], [1, 9, 1.5, BLUE], [1, 14.5, 1, CORAL], [1, 19, 2, GREEN], [2, 10.5, 1.5, BLUE], [3, 9.5, 1, BLUE], [3, 14, 1.5, CORAL], [3, 20, 1.5, GREEN], [4, 8.5, 1, BLUE], [4, 10, 1, BLUE], [4, 13, 1, CORAL], [4, 19.5, 2, GREEN], [5, 11, 1.5, CORAL], [6, 15, 2.5, BLUE]];
// Seven lanes from 6 AM to midnight, each a strip of facets half an hour wide at each side.
const weekGrid = (() => {
  const points: [number, number][] = [], tris: { t: number[]; tone: number }[] = [];
  for (let d = 0; d < 7; d++) {
    const first = points.length;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 37; c++) points.push([(c / 36 - 0.5) * 1.8, (d - 3) * 0.24 + (r - 0.5) * 0.13]);
    mesh(37, 2, first).forEach((t, n) => {
      const h = 6 + Math.floor(n / 2) / 2, on = week.find((b) => b[0] === d && h >= b[1] && h < b[1] + b[2]);
      tris.push({ t, tone: on ? on[3] : GRAY });
    });
  }
  return { points, tris };
})();
const timer = { set: 0, at: 0, held: false };
const tallow: Figure = {
  enter() { timer.set = 0; timer.held = false; },
  note(s) {
    if (s.mode === 'week') return 'An example week, one lane a day from 6 AM to midnight';
    if (timer.held) return `${timer.set} ${timer.set === 1 ? 'minute' : 'minutes'}`;
    if (timer.set) return `${timer.set} minutes, sped up to one a second`;
    return 'This minute, filling up. Drag to set a timer';
  },
  action: (mode) => (mode === 'week' ? '' : timer.set ? 'Cancel' : 'Set 25 minutes'),
  press() { timer.set = timer.set ? 0 : 25; timer.at = now(); timer.held = false; },
  drag(p, _, phase) {
    timer.set = Math.round(clamp((p.x / pill.W + 1) / 2, 1 / 60) * 60);
    timer.held = phase !== 'end';
    timer.at = now();
  },
  draw(s, put, poly) {
    if (s.mode === 'week') {
      weekGrid.points.forEach(([x, y], i) => put(i, x, y, HIDE));
      weekGrid.tris.forEach(({ t, tone }, n) => poly(n, t, tone, tone === GRAY ? 0.16 + grain(n) * 0.14 : 0.5 + grain(n) * 0.35));
      return;
    }
    const d = new Date();
    let level = d.getSeconds() + d.getMilliseconds() / 1000;
    if (timer.set) {
      level = timer.held || s.still ? timer.set : timer.set - (now() - timer.at);
      if (level <= 0) { timer.set = 0; level = 0; }
    }
    pill.points.forEach(([x, y, tone], i) => put(i, x, y, tone));
    pill.tris.forEach(({ t, at }, n) => (level / 60 > at ? poly(n, t, BLUE, 0.45 + grain(n) * 0.4) : poly(n, t, GRAY, 0.12 + grain(n) * 0.2)));
  },
};

/* ---------- Breathing: the face mesh, and its lips ---------- */
const POINTS = face.length / 3, EDGE = new Set(oval), KEYS = new Set([10, 13, 14, 152]);
const faceTris = Array.from({ length: facets.length / 3 }, (_, n) => ({ n, t: facets.slice(n * 3, n * 3 + 3), z: 0, lit: 0 }));
const REST = 0.006, LIMIT = 0.021; // the app's resting gap and threshold
const mouth = { held: false, m: 0, openFor: 0 };
const gap = () => REST + mouth.m * 0.05;
// Twelve seconds of checks, three a second: quiet, then talking, then an open mouth.
const trace = [6, 7, 6, 6, 7, 6, 30, 9, 26, 12, 34, 10, 14, 31, 8, 27, 11, 29, 7, 6, 6, 7, 6, 6, 13, 33, 41, 44, 45, 44, 46, 45, 43, 45, 44, 45].map((v) => v / 1000);
const alertAt = 28; // the check where 80% of the last second has been open
const breathing: Figure = {
  enter() { mouth.held = false; mouth.openFor = 0; },
  note(s) {
    if (s.mode === 'measure') return 'Lip gap divided by face height, from four points';
    if (s.mode === 'decide') return 'Twelve seconds, simulated: quiet, talking, then an open mouth';
    if (mouth.held && gap() > LIMIT) return mouth.openFor > 1 ? 'Close your mouth' : `Lip gap ${gap().toFixed(3)}, over the ${LIMIT} limit`;
    return 'The face mesh its model fits, 468 points';
  },
  action: (mode) => (mode === 'measure' || mode === 'decide' ? '' : mouth.held ? 'Close the mouth' : 'Open the mouth'),
  press() { mouth.held = !mouth.held; mouth.openFor = 0; },
  draw(s, put, poly) {
    let i = 0;
    if (s.mode === 'decide') {
      // A ridge line through the 36 checks, rising from left to right as it's drawn
      const X = 0.9, base = 0.55, tall = 1.15 / 0.05, wide = trace.length;
      const at = (k: number) => (k / (wide - 1) - 0.5) * 2 * X;
      const lift = (k: number) => trace[k] * tall * (s.still ? 1 : smooth(s.since * 1.6 - k * 0.05));
      for (let k = 0; k < wide; k++) put(i++, at(k), base - lift(k), trace[k] > LIMIT ? CORAL : INK);
      for (let k = 0; k < wide; k++) put(i++, at(k), base - lift(k) * 0.45, HIDE);
      for (let k = 0; k < wide; k++) put(i++, at(k), base, HIDE);
      ridge.forEach((t, n) => {
        const k = Math.floor((n % 70) / 2), hot = trace[k] > LIMIT && trace[k + 1] > LIMIT;
        poly(n, t, hot ? CORAL : GRAY, hot ? 0.4 + grain(n) * 0.4 : 0.25 + grain(n) * 0.4);
      });
      for (let m = 0; m < 45; m++) put(i++, (m / 44 - 0.5) * 2 * X, base - LIMIT * tall, BLUE); // the limit
      if (s.still || s.since > 2) put(i, at(alertAt), base - trace[alertAt] * tall - 0.1, INK); // the reminder
      return;
    }
    const measure = s.mode === 'measure';
    const target = mouth.held || measure ? 0.8 : 0;
    mouth.m = s.still ? target : mouth.m + (target - mouth.m) * (1 - Math.exp(-s.dt * 9));
    mouth.openFor = mouth.held ? mouth.openFor + s.dt : 0;
    const yaw = measure ? 0.1 * s.px : 0.5 * s.px + (s.still ? 0.3 : 0.18 * Math.sin(s.t * 0.4)), pitch = measure ? 0 : 0.25 * s.py;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const at = (p: number): [number, number, number] => {
      const x = face[p * 3], z = face[p * 3 + 2] - 3;
      let y = face[p * 3 + 1];
      // Below the line between the lips, the jaw drops. The corners stay put.
      if (y < -4.27) y -= mouth.m * 1.5 * clamp(1.15 - Math.abs(x) / 5.5);
      const z2 = z * cy - x * sy;
      return [(x * cy + z * sy) / 11.6, -((y + 0.9) * cp - z2 * sp) / 11.6, z2];
    };
    const spot: [number, number, number][] = [];
    for (; i < POINTS; i++) {
      spot.push(at(i));
      put(i, spot[i][0], spot[i][1], measure && KEYS.has(i) ? CORAL : !measure && EDGE.has(i) ? INK : HIDE);
    }
    // Light falls from the upper left. Facets turned away are skipped, the rest go back to front.
    for (const f of faceTris) {
      const [a, b, c] = f.t.map((p) => spot[p]);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = (b[2] - a[2]) / 11.6, wx = c[0] - a[0], wy = c[1] - a[1], wz = (c[2] - a[2]) / 11.6;
      const nx = -(uy * wz - uz * wy), ny = -(uz * wx - ux * wz), nz = -(ux * wy - uy * wx), len = Math.hypot(nx, ny, nz) || 1;
      f.z = nz <= 0 ? -99 : a[2] + b[2] + c[2];
      f.lit = clamp((-0.5 * nx - 0.45 * ny + 0.74 * nz) / len);
    }
    faceTris.sort((a, b) => a.z - b.z);
    for (const f of faceTris) {
      if (f.z === -99) continue;
      const dark = 1 - f.lit;
      if (measure) poly(f.n, f.t, GRAY, 0.12 + dark * 0.5);
      else if (f.n < LIP_FACETS) poly(f.n, f.t, CORAL, 0.55 + dark * 0.45);
      else poly(f.n, f.t, BLUE, 0.08 + dark * 0.85);
    }
    if (measure) {
      const line = (a: number, b: number, n: number, tone: number) => {
        const [ax, ay] = spot[a], [bx, by] = spot[b];
        for (let m = 1; m <= n; m++) { const f = m / (n + 1); put(i++, ax + (bx - ax) * f, ay + (by - ay) * f, tone); }
      };
      line(10, 13, 24, BLUE); line(13, 14, 2, CORAL); line(14, 152, 8, BLUE);
    }
  },
};
const ridge = mesh(trace.length, 3);

/* ---------- Film: three stocks, straight from their datasheets ---------- */
let stock = 0;
const film: Figure = {
  enter() { stock = 0; },
  note(s) {
    const f = films[s.mode === 'spectral' ? 2 : stock];
    if (s.mode === 'spectral') return 'Superia 400, sensitivity to light from 380 to 700 nm';
    if (!s.over) return `${f.name}, dye density by exposure`;
    const q = probeAt(s) * (f.curves[0].length - 1), k = Math.min(f.curves[0].length - 2, Math.floor(q));
    const [b, g, r] = f.curves.map((c) => (c[k] + (c[k + 1] - c[k]) * (q - k)).toFixed(2));
    return `${f.name}: blue ${b}, green ${g}, red ${r}`;
  },
  action: (mode) => (mode === 'spectral' ? '' : `Switch to ${films[(stock + 1) % films.length].name}`),
  press() { stock = (stock + 1) % films.length; },
  blend: (mode) => mode === 'spectral',
  draw(s, put, poly) {
    const X = 0.9, Y = 0.72, LAYERS = [BLUE, GREEN, CORAL, INK], N = 25;
    let i = 0;
    if (s.mode === 'spectral') {
      // Each layer is a hill of facets; where two overlap, both layers see that light
      films[2].spectral.forEach((c, l) => {
        const on = c.map((v, k) => (v > -1 ? k : -1)).filter((k) => k >= 0), a = on[0], z = on[on.length - 1];
        const heights = Array.from({ length: N }, (_, m) => {
          const q = a + (z - a) * (m / (N - 1)), k = Math.min(c.length - 2, Math.floor(q));
          const v = Math.max(0, c[k] + ((c[k + 1] > -1 ? c[k + 1] : c[k]) - c[k]) * (q - k));
          return [(q / (c.length - 1) - 0.5) * 2 * X, (v / 2.8) * 2 * Y];
        });
        for (const part of [1, 0.5, 0]) for (const [x, h] of heights) put(i++, x, Y - h * part, part === 1 ? LAYERS[l] : HIDE);
        hills[l].forEach((t, n) => poly(l * 100 + n, t, LAYERS[l], (l === 3 ? 0.2 : 0.3) + grain(l * 100 + n) * (l === 3 ? 0.16 : 0.32)));
      });
    } else {
      const f = films[stock], L = f.curves[0].length, probe = probeAt(s);
      const level = (c: number[], u: number) => {
        const q = clamp(u) * (L - 1), k = Math.min(L - 2, Math.floor(q));
        return Y - ((c[k] + (c[k + 1] - c[k]) * (q - k)) / 3.2) * 2 * Y;
      };
      f.curves.forEach((c, l) => { for (let m = 0; m < N; m++) { const u = m / (N - 1); put(i++, (u - 0.5) * 2 * X, level(c, u), LAYERS[l]); } });
      for (let m = 0; m < N; m++) put(i++, (m / (N - 1) - 0.5) * 2 * X, Y, HIDE);
      // A band of facets under each curve, brightest at the exposure being read
      bands.forEach((t, n) => {
        const u = (Math.floor((n % 48) / 2) + 0.5) / (N - 1), near = Math.exp(-Math.pow((u - probe) * 9, 2));
        poly(n, t, LAYERS[Math.floor(n / 48)], 0.16 + grain(n) * 0.24 + near * 0.45);
      });
      f.curves.forEach((c) => put(i++, (probe - 0.5) * 2 * X, level(c, probe), INK));
    }
    for (let m = 0; m < N; m++) put(i++, (m / (N - 1) - 0.5) * 2 * X, Y + 0.05, INK);
  },
};
const bands = mesh(25, 4);
const hills = [0, 1, 2, 3].map((l) => mesh(25, 3, l * 75));
const probeAt = (s: Scene) => clamp(0.5 + s.px * 0.55 + (s.still || s.over ? 0 : 0.12 * Math.sin(s.t * 0.5)));

/* ---------- Chain: a strip of windows you can throw ---------- */
const SW = 1.3, SH = 0.82, GAP = 0.035;
const cols = (() => {
  const widths = [1 / 3, 1 / 2, 1 / 4, 2 / 3, 1 / 3, 1 / 2, 1 / 4, 1 / 2];
  const run = SW - GAP;
  let x = 0;
  return widths.map((f, k) => {
    const w = run * f - GAP, left = x;
    x += w + GAP;
    // The same window twice: on the strip, and squeezed into a 4 by 2 grid. Six corners:
    // the frame, and the line under its title bar.
    const gw = (SW - GAP * 5) / 4, gh = (SH - GAP * 3) / 2;
    const gx = -SW / 2 + GAP + (k % 4) * (gw + GAP), gy = -SH / 2 + GAP + Math.floor(k / 4) * (gh + GAP);
    const window = (x0: number, y0: number, bw: number, bh: number) => [[x0, y0], [x0 + bw, y0], [x0, y0 + 0.075], [x0 + bw, y0 + 0.075], [x0, y0 + bh], [x0 + bw, y0 + bh], [x0 + bw * 0.62, y0 + 0.075 + (bh - 0.075) * 0.4]];
    return { left, w, strip: window(0, -SH / 2 + GAP, w, SH - 2 * GAP), grid: window(gx, gy, gw, gh) };
  });
})();
const PANES = [[0, 1, 3, 2], [2, 3, 6], [3, 5, 6], [5, 4, 6], [4, 2, 6]]; // a title bar and four facets
const TONES = [BLUE, GREEN, CORAL, BLUE, GREEN, CORAL, BLUE, GREEN]; // each window keeps its color
const stripEnd = cols[cols.length - 1].left + cols[cols.length - 1].w;
const maxScroll = stripEnd + 2 * GAP - SW;
const screen = along([[-SW / 2, -SH / 2, SW / 2, -SH / 2], [SW / 2, -SH / 2, SW / 2, SH / 2], [SW / 2, SH / 2, -SW / 2, SH / 2], [-SW / 2, SH / 2, -SW / 2, -SH / 2]]);
const strip = { focus: 1, goal: 0, at: 0, v: 0, next: 0, auto: true, grab: 0, held: false, lastX: 0, lastT: 0, fling: 0 };
// Scroll just far enough to show the focused window plus one gap.
const reveal = (k: number) => {
  const { left, w } = cols[k];
  strip.goal = clamp(clamp(strip.goal, left + w + 2 * GAP - SW, left), 0, maxScroll);
};
const focusOn = (k: number) => { strip.focus = (k + cols.length) % cols.length; reveal(strip.focus); };
const chain: Figure = {
  enter() { strip.auto = true; strip.next = now() + 2.2; strip.held = false; focusOn(1); },
  note: (s) => (s.mode === 'grid' ? 'Eight windows in a grid. Each new one shrinks the rest' : strip.auto ? 'The same eight windows on a strip. Drag to scroll' : `Window ${strip.focus + 1} of 8`),
  action: (mode) => (mode === 'grid' ? '' : 'Focus next window'),
  press() { strip.auto = false; focusOn(strip.focus + 1); },
  drag(p, from, phase) {
    const t = now();
    if (phase === 'start') { strip.auto = false; strip.held = true; strip.grab = strip.at; strip.fling = 0; }
    else if (phase === 'move') {
      const raw = strip.grab - (p.x - from.x), inside = clamp(raw, 0, maxScroll);
      strip.at = inside + (raw - inside) * 0.35; // rubber band past the ends
      strip.v = 0;
      if (t > strip.lastT) strip.fling = 0.6 * strip.fling + 0.4 * (-(p.x - strip.lastX) / Math.max(0.008, t - strip.lastT));
    } else {
      strip.held = false;
      if (t - strip.lastT > 0.1) strip.fling = 0; // a pause before letting go means no throw
      const land = clamp(strip.at + strip.fling * 0.25, 0, maxScroll);
      const edge = (k: number) => clamp(cols[k].left, 0, maxScroll);
      let best = 0;
      cols.forEach((_, k) => { if (Math.abs(edge(k) - land) < Math.abs(edge(best) - land) - 1e-6) best = k; });
      strip.goal = edge(best); strip.v = strip.fling; strip.focus = best;
    }
    strip.lastX = p.x; strip.lastT = t;
  },
  draw(s, put, poly) {
    if (strip.auto && !s.still && now() > strip.next) { strip.next = now() + 1.9; focusOn(strip.focus + 1); }
    if (s.still) strip.at = strip.goal;
    else if (!strip.held) {
      // Chain's own scroll spring: critically damped, 13 rad/s, stepped exactly
      const w = 13, e = Math.exp(-w * s.dt), o = strip.at - strip.goal, b = strip.v + w * o;
      strip.at = strip.goal + (o + b * s.dt) * e;
      strip.v = (strip.v - w * b * s.dt) * e;
    }
    let i = 0;
    const grid = s.mode === 'grid', left = -SW / 2 + GAP - strip.at;
    cols.forEach((c, k) => {
      const lit = grid || k === strip.focus, first = i;
      for (const [x, y] of grid ? c.grid : c.strip) put(i++, grid ? x : x + left + c.left, y, HIDE);
      const mid = grid ? 0 : left + c.left + c.w / 2, off = Math.abs(mid) > SW / 2;
      PANES.forEach((p, n) => poly(k * 5 + n, p.map((q) => first + q), off ? GRAY : TONES[k], (n ? 0.12 + n * 0.05 : 0.34) * (lit ? 2.1 : 1)));
    });
    for (const [x, y] of screen) put(i++, x, y, INK);
  },
};

/* ---------- AMC 8: a wheel of 675 problems ---------- */
// 27 contests around, 25 problems out, one tile for each.
const YEARS = [...Array.from({ length: 22 }, (_, i) => 1999 + i), 2022, 2023, 2024, 2025, 2026];
const PER = 25, HELD = YEARS.indexOf(2020);
const wheel = { from: 0, to: 0, at: 0, test: 0, prob: 0 };
const SPIN = 2.8;
const amc: Figure = {
  enter(mode) { if (mode !== 'range') amc.press!(); },
  note(s) {
    if (s.mode === 'range') return 'In the draw: problems 16 to 25, before 2020';
    if (!s.still && now() - wheel.at < SPIN) return 'Spinning';
    return `${YEARS[wheel.test]} AMC 8, problem ${wheel.prob + 1}`;
  },
  action: (mode) => (mode === 'range' ? '' : 'Spin again'),
  press() {
    // The app's own defaults: problems 16 to 25, tests from 2020 on held back
    wheel.test = Math.floor(Math.random() * HELD);
    wheel.prob = 15 + Math.floor(Math.random() * 10);
    const face = -((wheel.test / YEARS.length) * TAU + wheel.prob * 0.035); // turns the pick to three o'clock
    wheel.from = wheel.to;
    wheel.to = face + TAU * (Math.floor((wheel.from - face) / TAU) + 3);
    wheel.at = now();
  },
  draw(s, put, poly) {
    const p = s.still || s.mode === 'range' ? 1 : clamp((now() - wheel.at) / SPIN);
    const angle = wheel.from + (wheel.to - wheel.from) * (1 - Math.pow(1 - p, 4));
    const landed = s.mode !== 'range' && (s.still || now() - wheel.at > SPIN - 0.25), T = YEARS.length;
    for (let k = 0; k <= PER; k++) for (let t = 0; t < T; t++) {
      const r = 0.2 + 0.7 * (k / PER), a = ((t - 0.5) / T) * TAU + angle + (k - 0.5) * 0.035;
      put(k * T + t, r * Math.cos(a), r * Math.sin(a), k === PER ? INK : HIDE);
    }
    for (let n = 0; n < T * PER; n++) {
      const t = n % T, prob = Math.floor(n / T), pick = t === wheel.test && prob === wheel.prob;
      let tone = RINGS[Math.floor(prob / 5)], shade = 0.35 + grain(n) * 0.4;
      if (s.mode === 'range') { if (t >= HELD || prob < 15) { tone = GRAY; shade = 0.15 + grain(n) * 0.2; } }
      else if (landed && pick) { tone = INK; shade = 1; }
      else if (landed && t !== wheel.test) shade *= 0.32; // the contest stays bright, the rest step back
      poly(n, tiles[n], tone, shade);
    }
  },
};
const RINGS = [BLUE, BLUE, GREEN, CORAL, CORAL]; // five problems to a ring, easy to hard; the last two are the ones drawn
const tiles = Array.from({ length: YEARS.length * PER }, (_, n) => {
  const T = YEARS.length, t = n % T, k = Math.floor(n / T), u = (t + 1) % T;
  return [k * T + t, k * T + u, (k + 1) * T + u, (k + 1) * T + t];
});

export const figures: Record<string, Figure> = { iris, tallow, breathing, film, chain, amc };
