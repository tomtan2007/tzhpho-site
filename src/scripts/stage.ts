// Draws the dots and the facets between them. Each point rides its own critically damped spring, so a figure can
// change mid-flight without a jump. The canvas stays alive between pages, so the
// dots carry over from the home page into a project and back.
import { COUNT, figures, palette, type Point, type Scene } from './figures';

export function startStage(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d');
  if (!g) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = canvas.parentElement!;
  const caption = stage.querySelector<HTMLElement>('[data-caption]')!;
  const button = stage.querySelector<HTMLButtonElement>('[data-action]')!;
  const born = performance.now();

  const x = new Float32Array(COUNT), y = new Float32Array(COUNT), r = new Float32Array(COUNT);
  const ink = palette.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
  const tint = new Float32Array(COUNT * 3), used = new Uint8Array(COUNT);
  // Polygons on show, and the last drawing's, which fold up and fade as the points leave
  type Facet = { key: number; points: readonly number[]; tone: number; shade: number };
  const shade = new Float32Array(1000 * 3);
  let facets: Facet[] = [], leaving: { facets: Facet[]; tint: Float32Array; at: number } | null = null, fresh = true;
  const vx = new Float32Array(COUNT), vy = new Float32Array(COUNT);
  const pace = Float32Array.from({ length: COUNT }, () => 6 + Math.random() * 5);

  let sections: HTMLElement[] = [], preview = '';
  let W = 0, H = 0, unit = 1, radius = 2, active = '', mode = '', since = 0, frame = 0, last = 0, snap = true, queued = false;
  let mx = -9999, my = -9999, px = 0, py = 0, near = 0, end = 0, endNow = 0;
  let from: Point | null = null, moved = false;

  function measure() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (canvas.clientWidth === W && canvas.clientHeight === H) return;
    W = canvas.clientWidth; H = canvas.clientHeight; unit = Math.min(W, H) / 2;
    radius = 2.7 * Math.min(1.5, Math.max(0.6, unit / 420)); // one size for every dot
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g!.setTransform(dpr, 0, 0, dpr, 0, 0);
    snap = true;
    pick();
  }

  function show(name: string, how: string) {
    if (name === active && how === mode) return;
    const same = name === active;
    active = name; mode = how;
    since = performance.now();
    leaving = facets.length ? { facets, tint: shade.slice(), at: since } : null;
    facets = []; fresh = true;
    if (!same || !how) figures[name].enter?.(how);
    label();
  }

  // The section nearest the middle of the reading area sets the figure, unless a
  // project in the index is being pointed at.
  function pick() {
    const line = innerHeight * (innerWidth < 900 ? 0.72 : 0.5);
    let best = sections[0], gap = Infinity;
    for (const s of sections) {
      const b = s.getBoundingClientRect();
      const d = b.top > line ? b.top - line : b.bottom < line ? line - b.bottom : 0;
      if (d < gap) { gap = d; best = s; }
    }
    const left = document.documentElement.scrollHeight - innerHeight - scrollY;
    end = Math.min(1, Math.max(0, 1 - left / (innerHeight * 0.5)));
    show(preview || best?.dataset.figure || 'iris', preview ? '' : best?.dataset.mode ?? '');
    if (still.matches) refresh();
  }

  function scene(t: number, dt: number): Scene {
    return { t: (t - born) / 1000, dt, since: Math.max(0, t - since) / 1000, mode, px, py, near, over: mx > -9000, end: endNow, still: still.matches };
  }
  function label() {
    const f = figures[active], note = f.note(scene(performance.now(), 0)), act = preview ? '' : f.action?.(mode) ?? '';
    if (caption.textContent !== note) caption.textContent = note;
    if (button.textContent !== act) button.textContent = act;
    button.hidden = !act;
    canvas.style.cursor = f.drag && act ? 'grab' : f.press && act ? 'pointer' : '';
  }

  function fill(list: Facet[], color: Float32Array, alpha: number) {
    g!.globalAlpha = alpha;
    g!.lineWidth = 0.7; // closes the hairline gaps between neighbors
    for (const { key, points } of list) {
      g!.fillStyle = g!.strokeStyle = `rgb(${color[key * 3] | 0} ${color[key * 3 + 1] | 0} ${color[key * 3 + 2] | 0})`;
      g!.beginPath();
      points.forEach((p, n) => (n ? g!.lineTo(x[p], y[p]) : g!.moveTo(x[p], y[p])));
      g!.closePath();
      g!.fill();
      if (g!.globalCompositeOperation === 'source-over') g!.stroke(); // would show as wires when mixing
    }
    g!.globalAlpha = 1;
  }

  function paint(t: number) {
    const calm = still.matches;
    const dt = Math.min(0.04, Math.max(0.001, (t - last) / 1000));
    last = t;
    const box = canvas.getBoundingClientRect();
    const lx = mx - box.left, ly = my - box.top, seen = mx > -9000;
    const ease = calm ? 1 : 1 - Math.exp(-dt * 5);
    px += ((seen ? Math.max(-1, Math.min(1, (lx - W / 2) / (W / 2))) : 0) - px) * ease;
    py += ((seen ? Math.max(-1, Math.min(1, (ly - H / 2) / (H / 2))) : 0) - py) * ease;
    const away = Math.hypot(lx - W / 2, ly - H / 2) / unit;
    near += ((seen && !calm ? Math.max(0, 1 - away / 1.6) : 0) - near) * ease;
    endNow += (end - endNow) * ease;

    const s = scene(t, dt), jump = snap || calm;
    snap = false;
    // Dots set off at their own pace, then fall into step so moving lines stay crisp
    const step = Math.min(1, Math.max(0, s.since - 0.9));

    g!.clearRect(0, 0, W, H);
    used.fill(0);
    facets = [];
    figures[active].draw(s, (i, ux, uy, tone) => {
      const dot = used[i] = tone < 0 ? 0 : 1;
      let tx = W / 2 + ux * unit, ty = H / 2 + uy * unit;
      if (jump) {
        x[i] = tx; y[i] = ty; r[i] = dot ? radius : 0; vx[i] = vy[i] = 0;
      } else {
        // Dots lean out of the cursor's way
        const dx = tx - lx, dy = ty - ly, d2 = dx * dx + dy * dy;
        if (seen && !from && d2 < 4900 && d2 > 0.01) {
          const d = Math.sqrt(d2), push = (1 - d / 70) * 12;
          tx += (dx / d) * push; ty += (dy / d) * push;
        }
        // Exact step of a critically damped spring: stable at any frame rate
        const k = pace[i] + ((from ? 30 : 14) - pace[i]) * step, e = Math.exp(-k * dt);
        const ox = x[i] - tx, oy = y[i] - ty;
        const bx = vx[i] + k * ox, by = vy[i] + k * oy;
        x[i] = tx + (ox + bx * dt) * e; y[i] = ty + (oy + by * dt) * e;
        vx[i] = (vx[i] - k * bx * dt) * e; vy[i] = (vy[i] - k * by * dt) * e;
      }
      if (!dot) return;
      const c = ink[tone], mix = jump ? 1 : 1 - Math.exp(-dt * 10);
      for (let k = 0; k < 3; k++) tint[i * 3 + k] += (c[k] - tint[i * 3 + k]) * mix;
    }, (key, points, tone, depth) => {
      const c = ink[tone], mix = jump || fresh ? 1 : 1 - Math.exp(-dt * 10), d = Math.min(1, Math.max(0, depth));
      for (let k = 0; k < 3; k++) shade[key * 3 + k] += (255 + (c[k] - 255) * d - shade[key * 3 + k]) * mix;
      facets.push({ key, points, tone, shade: d });
    });
    fresh = false;
    if (leaving) {
      const left = calm ? 0 : 1 - (t - leaving.at) / 380;
      if (left > 0) fill(leaving.facets, leaving.tint, left * left);
      else leaving = null;
    }
    const arrive = calm ? 1 : Math.min(1, Math.max(0, (s.since - 0.12) / 0.6));
    g!.globalCompositeOperation = figures[active].blend?.(mode) ? 'multiply' : 'source-over';
    fill(facets, shade, arrive * arrive);
    g!.globalCompositeOperation = 'source-over';
    // Dots a drawing doesn't need fade out where they are
    const fade = jump ? 1 : 1 - Math.exp(-dt * 9);
    for (let i = 0; i < COUNT; i++) {
      r[i] += ((used[i] ? radius : 0) - r[i]) * fade;
      if (r[i] < 0.05) continue;
      g!.fillStyle = `rgb(${tint[i * 3] | 0} ${tint[i * 3 + 1] | 0} ${tint[i * 3 + 2] | 0})`;
      g!.beginPath();
      g!.arc(x[i], y[i], r[i], 0, 6.2832);
      g!.fill();
    }
    label();
  }

  // Reduced motion draws one finished frame whenever something changes.
  function refresh() {
    if (queued) return;
    queued = true;
    requestAnimationFrame((t) => { queued = false; paint(t); });
  }
  function loop(t: number) { paint(t); frame = requestAnimationFrame(loop); }
  function go() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (still.matches) refresh();
    else if (!document.hidden) frame = requestAnimationFrame(loop);
  }
  // Called on every page: reads which figures the new page asks for.
  function read() {
    preview = '';
    sections = [...document.querySelectorAll<HTMLElement>('[data-figure]')];
    document.querySelectorAll<HTMLElement>('[data-preview]').forEach((a) => {
      const on = () => { preview = a.dataset.preview!; pick(); };
      const off = () => { preview = ''; pick(); };
      a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') on(); });
      a.addEventListener('pointerleave', off);
      a.addEventListener('focus', () => { if (a.matches(':focus-visible')) on(); });
      a.addEventListener('blur', off);
    });
    measure();
    pick();
  }

  const point = (e: PointerEvent): Point => {
    const b = canvas.getBoundingClientRect();
    return { x: (e.clientX - b.left - W / 2) / unit, y: (e.clientY - b.top - H / 2) / unit };
  };
  const usable = () => !!figures[active].action?.(mode);
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || !usable()) return;
    from = point(e); moved = false;
    if (figures[active].drag) canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!from) return;
    const p = point(e), f = figures[active];
    if (!moved && Math.hypot(p.x - from.x, p.y - from.y) * unit > 4) { moved = true; f.drag?.(from, from, 'start'); }
    if (moved) f.drag?.(p, from, 'move');
    if (still.matches) refresh();
  });
  const release = (e: PointerEvent) => {
    if (!from) return;
    const f = figures[active], start = from;
    from = null;
    if (moved) f.drag?.(point(e), start, 'end');
    else if (e.type === 'pointerup') f.press?.();
    if (still.matches) refresh();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  button.addEventListener('click', () => { figures[active].press?.(); label(); if (still.matches) refresh(); });

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (still.matches) refresh();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mx = my = -9999; });
  addEventListener('scroll', pick, { passive: true });
  document.addEventListener('visibilitychange', go);
  still.addEventListener('change', go);
  new ResizeObserver(measure).observe(canvas);
  read();
  go();
  return read;
}
