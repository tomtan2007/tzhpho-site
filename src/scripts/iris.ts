// A seven-blade camera iris that closes over the whole page, and opens again on
// the photo site. Skipped when the visitor prefers reduced motion.
const BLADES = 7;
const STEP = (Math.PI * 2) / BLADES;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function overlay() {
  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.dataset.iris = '';
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1000';
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  document.body.append(c);
  const g = c.getContext('2d')!;
  g.scale(dpr, dpr);
  return { c, g };
}

// `open` runs from 0 (shut) to 1 (clear of every corner of the window).
function draw(g: CanvasRenderingContext2D, cx: number, cy: number, open: number) {
  const w = innerWidth, h = innerHeight;
  const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
  const a = far * open;
  const corner = a / Math.cos(STEP / 2);
  const turn = (1 - open) * 1.1;
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#000';
  g.beginPath();
  g.rect(0, 0, w, h);
  for (let k = 0; k < BLADES; k++) {
    const t = turn + STEP * (k + 0.5);
    g[k ? 'lineTo' : 'moveTo'](cx + corner * Math.cos(t), cy + corner * Math.sin(t));
  }
  g.closePath();
  g.fill('evenodd');
  // Blade edges, catching a little light
  g.strokeStyle = 'rgb(255 255 255 / 0.22)';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 0; k < BLADES; k++) {
    const t = turn + STEP * (k + 0.5), dir = turn + STEP * k - Math.PI / 2;
    const x = cx + corner * Math.cos(t), y = cy + corner * Math.sin(t);
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(dir) * far * 3, y + Math.sin(dir) * far * 3);
  }
  g.stroke();
}

function run(ms: number, frame: (p: number) => void, done: () => void) {
  const t0 = performance.now();
  const tick = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - t0) / ms));
    frame(p);
    p < 1 ? requestAnimationFrame(tick) : done();
  };
  requestAnimationFrame(tick);
}

export function closeIris(cx: number, cy: number, done: () => void) {
  if (reduced()) return done();
  const { g } = overlay();
  run(850, (p) => draw(g, cx, cy, Math.pow(1 - p, 3)), () => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, innerWidth, innerHeight);
    done();
  });
}

export function openIris(ready: () => void) {
  if (reduced()) return ready();
  const { c, g } = overlay();
  draw(g, innerWidth / 2, innerHeight / 2, 0);
  ready();
  run(1000, (p) => draw(g, innerWidth / 2, innerHeight / 2, p * p * (3 - 2 * p)), () => c.remove());
}
