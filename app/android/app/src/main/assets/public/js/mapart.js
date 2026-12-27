// The Rimewild map, drawn by code from data/mapterrain.js instead of one big picture.
// Everything with an edge (coast, land, trees, roads, names) is a vector line, drawn at its real size on the screen, so
// it is sharp at every zoom. Only what is soft by nature is a small picture that may be stretched: the pigment in the
// paint and the fog over unknown land. No SVG filters: Safari paints those at the size before zooming.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  // A small seeded random generator: the same seed always draws the same map.
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // Smooth noise between 0 and 1, the same for the same seed: big soft shapes with smaller ones on top.
  function noise(seed) {
    const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    const one = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
      const t = h(X, Y) + (h(X + 1, Y) - h(X, Y)) * u, l = h(X, Y + 1) + (h(X + 1, Y + 1) - h(X, Y + 1)) * u; return t + (l - t) * v; };
    return (x, y, octaves) => { let sum = 0, amp = 0.5, all = 0; for (let i = 0; i < octaves; i++) { sum += amp * one(x, y); all += amp; x = x * 2 + 17; y = y * 2 + 31; amp *= 0.55; } return sum / all; };
  }
  const f1 = n => Math.round(n * 10) / 10;
  const f2 = n => Math.round(n * 100) / 100;
  // Catmull-Rom through the points, as smooth cubic curves.
  function smooth(pts, closed) {
    const n = pts.length; let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const a = closed || i > 0 ? p0 : p1, b = closed || i + 2 < n ? p3 : p2;
      d += `C${f1(p1[0] + (p2[0] - a[0]) / 6)} ${f1(p1[1] + (p2[1] - a[1]) / 6)} ${f1(p2[0] - (b[0] - p1[0]) / 6)} ${f1(p2[1] - (b[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  }
  // A wobbly round shape.
  function blob(cx, cy, rx, ry, shape, n = 30) {
    const r = rng(shape * 97 + 1), ph = [r() * 6.3, r() * 6.3, r() * 6.3], out = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const k = 1 + 0.16 * Math.sin(3 * a + ph[0]) + 0.08 * Math.sin(5 * a + ph[1]) + 0.05 * Math.sin(9 * a + ph[2]); out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    return out;
  }
  // The coast between the given points, with small bays and capes so it does not look drawn with a ruler.
  function coastline(A) {
    const r = rng(A.seed), out = [];
    for (let i = 0; i < A.coast.length - 1; i++) {
      const [x0, y0] = A.coast[i], [x1, y1] = A.coast[i + 1], steps = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
      for (let s = 0; s < steps; s++) { const t = s / steps; out.push([x0 + (x1 - x0) * t + (r() - 0.5) * 5, y0 + (y1 - y0) * t]); }
    }
    out.push(A.coast[A.coast.length - 1]);
    return out;
  }
  function coastX(A, y) {
    const c = A.coast; for (let i = 0; i < c.length - 1; i++) if (y >= c[i][1] && y <= c[i + 1][1]) { const t = (y - c[i][1]) / (c[i + 1][1] - c[i][1]); return c[i][0] + (c[i + 1][0] - c[i][0]) * t; }
    return c[c.length - 1][0];
  }
  const inEllipse = (x, y, g, k = 1) => ((x - g.x) / g.rx) ** 2 + ((y - g.y) / g.ry) ** 2 < k;

  // A line with a painter's hand: more points along it, each pushed a little aside by the noise.
  function wobble(pts, closed, A, amount) {
    const nx = noise(A.seed + 1), ny = noise(A.seed + 2), out = [], n = pts.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % n], steps = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.5));
      for (let k = 0; k < steps; k++) { const x = a[0] + (b[0] - a[0]) * k / steps, y = a[1] + (b[1] - a[1]) * k / steps;
        out.push([x + (nx(x * 0.07, y * 0.07, 4) - 0.5) * amount, y + (ny(x * 0.07, y * 0.07, 4) - 0.5) * amount]); }
    }
    if (!closed) out.push(pts[n - 1]);
    return out;
  }

  const COLOUR = { snow: ['#6E7A88', 0.6], forest: ['#2F4A40', 0.85], peaks: ['#5A5040', 0.7], marsh: ['#3E5040', 0.75], south: ['#4C4230', 0.5] };
  const cache = {};
  function shapes(A) {
    if (cache.shapes) return cache.shapes;
    const coast = coastline(A), W = A.w, H = A.h;
    const coastD = smooth(wobble(coast, false, A, 11), false);
    const landD = coastD + `L${W + 60} ${H + 100}L${W + 60} -60Z`;
    const islandD = A.islands.map(i => smooth(wobble(blob(i.x, i.y, i.r, i.r * 0.85, i.shape, 16), true, A, 6), true)).join('');
    return (cache.shapes = { coastD, landD, islandD });
  }
  // The land: sea, coast, washes of colour and ice.
  function landSvg(A) {
    const { coastD, landD, islandD } = shapes(A), W = A.w, H = A.h, r = rng(A.seed + 5), shore = coastD + islandD;
    // A wash is laid down twice, the second a little smaller: a soft edge that is still sharp.
    const regions = A.regions.map(g => { const [c, o] = COLOUR[g.kind] || ['#444', 0.5]; return [1, 0.93, 0.85].map(k => `<path d="${smooth(wobble(blob(g.x, g.y, g.rx * k, g.ry * k, g.shape), true, A, 14), true)}" fill="${c}" opacity="${f2(1 - Math.pow(1 - o, 1 / 3))}"/>`).join(''); }).join('');
    const lakes = A.lakes.map(l => `<path d="${smooth(wobble(blob(l.x, l.y, l.r, l.r * 0.8, l.shape, 16), true, A, 5), true)}" fill="#1E3646" stroke="#7FA0B4" stroke-opacity="0.5" stroke-width="0.8"/>`).join('');
    let ice = ''; for (let i = 0; i < A.ice.count; i++) { const x = A.ice.x[0] + r() * (A.ice.x[1] - A.ice.x[0]), y = A.ice.y[0] + r() * (A.ice.y[1] - A.ice.y[0]); if (x > coastX(A, y) - 8) continue; const s = 1.5 + r() * 4; ice += `<path d="${smooth(blob(x, y, s * 1.4, s, i + 50, 7), true)}" fill="#DCE6EC" opacity="${f1(0.35 + r() * 0.4)}"/>`; }
    const edge = (list, colour) => list.map(([w, o]) => `<path d="${shore}" fill="none" stroke="${colour}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round"/>`).join('');
    return `<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>
<linearGradient id="mland" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B4140"/><stop offset="0.55" stop-color="#3C3B31"/><stop offset="1" stop-color="#46392A"/></linearGradient>
<clipPath id="mlandclip"><path d="${landD}${islandD}"/></clipPath></defs>
${edge([[36, 0.03], [30, 0.03], [24, 0.04], [18, 0.05], [13, 0.06], [8, 0.08], [4, 0.14]], '#7FA0B4')}<path d="${landD}${islandD}" fill="url(#mland)"/>
<g clip-path="url(#mlandclip)">${regions}${lakes}${edge([[7, 0.1], [4.5, 0.14], [2.4, 0.2]], '#1F1E18')}</g>
<path d="${shore}" fill="none" stroke="#CDB68A" stroke-width="0.6" opacity="0.6" stroke-linejoin="round"/>${ice}</svg>`;
  }
  // Little ink drawings: peaks, trees, reeds and waves. They show only when you zoom in close.
  function detailPaths(A) {
    if (cache.detail) return cache.detail;
    const r = rng(A.seed + 11), P = (window.WORLD && window.WORLD.places) || {}, out = { peak: '', tree: '', reed: '', wave: '' };
    const free = (x, y) => Object.keys(P).every(k => Math.hypot(P[k].x - x, P[k].y - y) > 20);
    const kindAt = (x, y) => { for (const g of A.regions) if (g.kind !== 'south' && inEllipse(x, y, g, 0.72)) return g.kind; return null; };
    for (let gy = 6; gy < A.h; gy += 13) for (let gx = 4; gx < A.w; gx += 13) {
      const x = gx + (r() - 0.5) * 8, y = gy + (r() - 0.5) * 8, s = 0.85 + r() * 0.4, roll = r();
      if (!free(x, y)) continue;
      if (x > coastX(A, y) + 7) {
        const k = kindAt(x, y);
        if ((k === 'peaks' && roll < 0.75) || (k === 'snow' && roll < 0.18)) out.peak += `M${f1(x - 5 * s)} ${f1(y + 3 * s)}l${f1(5 * s)} ${f1(-7 * s)}l${f1(5 * s)} ${f1(7 * s)}M${f1(x - 1.4 * s)} ${f1(y - 2 * s)}l${f1(1.4 * s)} ${f1(1 * s)}`;
        else if (k === 'forest' && roll < 0.85) out.tree += `M${f1(x - 2.3 * s)} ${f1(y + 2 * s)}l${f1(2.3 * s)} ${f1(-5.2 * s)}l${f1(2.3 * s)} ${f1(5.2 * s)}zM${f1(x)} ${f1(y + 2 * s)}v${f1(1.4 * s)}`;
        else if (k === 'marsh' && roll < 0.7) out.reed += `M${f1(x)} ${f1(y + 2)}v-4M${f1(x - 2)} ${f1(y + 2)}l0.7-3.3M${f1(x + 2)} ${f1(y + 2)}l-0.7-3.3`;
        else if (!k && roll < 0.07) out.tree += `M${f1(x - 2.3 * s)} ${f1(y + 2 * s)}l${f1(2.3 * s)} ${f1(-5.2 * s)}l${f1(2.3 * s)} ${f1(5.2 * s)}zM${f1(x)} ${f1(y + 2 * s)}v${f1(1.4 * s)}`;
      } else if (x < coastX(A, y) - 16 && y > 150 && roll < 0.22) out.wave += `M${f1(x - 4)} ${f1(y)}q2-2 4 0q2 2 4 0`;
    }
    return (cache.detail = out);
  }
  // The overlay: names, drawings, and fog over land you do not know yet. known: { placeId: 1 }.
  function overlaySvg(A, known) {
    const d = detailPaths(A), P = (window.WORLD && window.WORLD.places) || {}, W = A.w, H = A.h;
    const line = (dd, colour, extra) => dd ? `<path d="${dd}" fill="none" stroke="${colour}" stroke-width="1.4" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>` : '';
    const labels = A.labels.map(l => `<text class="${l.near ? 'mnear' : ''}" x="${l.x}" y="${l.y}" fill="${l.colour}" font-family="IM Fell English, Georgia, serif" font-style="italic" font-size="${l.size}" letter-spacing="${l.size * 0.2}"${l.turn ? ` transform="rotate(${l.turn} ${l.x} ${l.y})"` : ''}>${l.text}</text>`).join('');
    const holes = Object.keys(known || {}).filter(k => P[k]).map(k => P[k].x + ',' + P[k].y).join(' ');
    return `<svg class="mover" viewBox="0 0 ${W} ${H}" aria-hidden="true">
<g class="mdetail">${line(d.peak, '#D7C49A', 'opacity="0.8"')}${d.tree ? `<path d="${d.tree}" fill="#2A4038" stroke="#9EC2AE" stroke-width="1.3" vector-effect="non-scaling-stroke" stroke-linejoin="round" opacity="0.85"/>` : ''}${line(d.reed, '#A9C28E', 'opacity="0.8"')}${line(d.wave, '#7FA0B4', 'opacity="0.6"')}</g>
<g class="mnames" opacity="0.75">${labels}</g></svg><canvas id="mfog" class="mfog" data-holes="${holes}" aria-hidden="true"></canvas>`;
  }
  const brush = c => { if (/jsdom/i.test((window.navigator || {}).userAgent || '')) return null; try { return c.getContext('2d'); } catch (e) { return null; } };   // the test browser cannot paint
  // The pigment: a light, uneven grain over sea and land. One small picture, painted once.
  function pigment(A) {
    if (cache.pigment !== undefined) return cache.pigment;
    const c = document.createElement('canvas'), ctx = brush(c); if (!ctx) return (cache.pigment = null);
    const k = 1.5, W = c.width = (A.w + 80) * k, H = c.height = (A.h + 80) * k, n = noise(A.seed + 3), r = rng(A.seed + 4), im = ctx.createImageData(W, H), f = 0.05 / k;
    // A little chance in the rounding (r) keeps the soft washes free of steps.
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { im.data[i] = 255; im.data[i + 1] = 235; im.data[i + 2] = 199; im.data[i + 3] = Math.floor(Math.max(0, (n(x * f, y * f, 4) - 0.32) * 92) + r()); }
    ctx.putImageData(im, 0, 0); c.className = 'mpig'; c.setAttribute('aria-hidden', 'true');
    return (cache.pigment = c);
  }
  // Fog over the land you do not know yet, with a soft hole round every place you do.
  function fog(A) {
    const c = document.getElementById('mfog'), ctx = c && brush(c); if (!ctx) return;
    c.width = A.w + 80; c.height = A.h + 80;
    ctx.fillStyle = 'rgba(11,16,22,0.55)'; ctx.fillRect(0, 0, c.width, c.height); ctx.globalCompositeOperation = 'destination-out';
    c.dataset.holes.split(' ').filter(Boolean).forEach(p => { const [x, y] = p.split(',').map(v => +v + 40), g = ctx.createRadialGradient(x, y, 0, x, y, 92);
      g.addColorStop(0, '#000'); g.addColorStop(0.55, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - 92, y - 92, 184, 184); });
  }
  window.MAP_ART = {
    // The land goes inside #mterrain, and the fog is painted. Call it after the map is on the page.
    mount(el) {
      const A = window.MAPART; if (!el || !A) return;
      el.innerHTML = cache.land || (cache.land = landSvg(A));
      const p = pigment(A); if (p) el.appendChild(p);
      fog(A);
    },
    overlay(known) { return window.MAPART ? overlaySvg(window.MAPART, known) : ''; },
    // For tests: the same seed gives the same map.
    _detail() { cache.detail = null; return detailPaths(window.MAPART); },
    _land() { cache.shapes = null; return landSvg(window.MAPART); }
  };
})();
