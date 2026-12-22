// The Rimewild map, painted by code from data/mapterrain.js instead of one big picture.
// Two layers:
// - the land (sea, coast, washes of colour, ice): heavy watercolour filters, so it is painted once into a
//   canvas and reused. Until that is ready (and in tests) the same picture is shown as plain SVG.
// - the overlay (names, little drawings of trees and peaks, the fog over unknown land): light vector lines
//   that stay sharp at every zoom. The map shows or hides parts of it by zoom level (see .mapwrap.z-roads).
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  // A small seeded random generator: the same seed always draws the same map.
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const f1 = n => Math.round(n * 10) / 10;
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

  const COLOUR = { snow: ['#6E7A88', 0.6], forest: ['#2F4A40', 0.85], peaks: ['#5A5040', 0.7], marsh: ['#3E5040', 0.75], south: ['#4C4230', 0.5] };
  const cache = {};
  function shapes(A) {
    if (cache.shapes) return cache.shapes;
    const coast = coastline(A), W = A.w, H = A.h;
    const coastD = smooth(coast, false);
    const landD = coastD + `L${W + 60} ${H + 60}L${W + 60} -60Z`;
    const islandD = A.islands.map(i => smooth(blob(i.x, i.y, i.r, i.r * 0.85, i.shape, 16), true)).join('');
    return (cache.shapes = { coastD, landD, islandD });
  }
  // The land layer: the part with heavy filters.
  function landSvg(A, px) {
    const { coastD, landD, islandD } = shapes(A), W = A.w, H = A.h, r = rng(A.seed + 5);
    const regions = A.regions.map(g => { const [c, o] = COLOUR[g.kind] || ['#444', 0.5]; return `<path d="${smooth(blob(g.x, g.y, g.rx, g.ry, g.shape), true)}" fill="${c}" opacity="${o}" filter="url(#mwob)"/>`; }).join('');
    const lakes = A.lakes.map(l => `<path d="${smooth(blob(l.x, l.y, l.r, l.r * 0.8, l.shape, 16), true)}" fill="#1E3646" stroke="#7FA0B4" stroke-opacity="0.5" stroke-width="0.8" filter="url(#mwob)"/>`).join('');
    let ice = ''; for (let i = 0; i < A.ice.count; i++) { const x = A.ice.x[0] + r() * (A.ice.x[1] - A.ice.x[0]), y = A.ice.y[0] + r() * (A.ice.y[1] - A.ice.y[0]); if (x > coastX(A, y) - 8) continue; const s = 1.5 + r() * 4; ice += `<path d="${smooth(blob(x, y, s * 1.4, s, i + 50, 7), true)}" fill="#DCE6EC" opacity="${f1(0.35 + r() * 0.4)}"/>`; }
    const halo = [[34, 0.05], [20, 0.07], [10, 0.1], [4, 0.18]].map(([w, o]) => `<path d="${coastD}${islandD}" fill="none" stroke="#7FA0B4" stroke-width="${w}" opacity="${o}" filter="url(#mwob)"/>`).join('');
    const size = px ? `width="${W * px}" height="${H * px}"` : `width="${W}" height="${H}"`;
    return `<svg xmlns="${NS}" ${size} viewBox="0 0 ${W} ${H}" aria-hidden="true" style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;display:block"><defs>
<filter id="mwob" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="${A.seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="mpig" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="4" seed="${A.seed + 2}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 0.92  0 0 0 0 0.78  0 0 0 0.22 -0.05"/></filter>
<filter id="mpool" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6"/></filter>
<linearGradient id="mland" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B4140"/><stop offset="0.55" stop-color="#3C3B31"/><stop offset="1" stop-color="#46392A"/></linearGradient>
<clipPath id="mlandclip"><path d="${landD}${islandD}"/></clipPath></defs>
<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="#142029"/><rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" filter="url(#mpig)" opacity="0.6"/>
${halo}<path d="${landD}${islandD}" fill="url(#mland)" filter="url(#mwob)"/>
<g clip-path="url(#mlandclip)">${regions}${lakes}<rect x="0" y="0" width="${W}" height="${H}" filter="url(#mpig)" opacity="0.9"/></g>
<path d="${coastD}${islandD}" fill="none" stroke="#1F1E18" stroke-width="2.6" opacity="0.6" filter="url(#mpool)"/>
<path d="${coastD}${islandD}" fill="none" stroke="#CDB68A" stroke-width="0.6" opacity="0.55" filter="url(#mwob)"/>${ice}</svg>`;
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
    const line = (dd, colour, extra) => dd ? `<path d="${dd}" fill="none" stroke="${colour}" stroke-width="1.1" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round" ${extra || ''}/>` : '';
    const labels = A.labels.map(l => `<text class="${l.near ? 'mnear' : ''}" x="${l.x}" y="${l.y}" fill="${l.colour}" font-family="IM Fell English, Georgia, serif" font-style="italic" font-size="${l.size}" letter-spacing="${l.size * 0.2}"${l.turn ? ` transform="rotate(${l.turn} ${l.x} ${l.y})"` : ''}>${l.text}</text>`).join('');
    const holes = Object.keys(known || {}).filter(k => P[k]).map(k => `<circle cx="${P[k].x}" cy="${P[k].y}" r="92" fill="url(#mfogh)"/>`).join('');
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none;overflow:visible"><defs>
<radialGradient id="mfogh"><stop offset="0" stop-color="#000"/><stop offset="0.55" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<mask id="mfog" maskUnits="userSpaceOnUse" x="-40" y="-40" width="${W + 80}" height="${H + 80}"><rect x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="#fff"/>${holes}</mask></defs>
<g class="mdetail">${line(d.peak, '#D7C49A', 'opacity="0.8"')}${d.tree ? `<path d="${d.tree}" fill="#2A4038" stroke="#9EC2AE" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round" opacity="0.85"/>` : ''}${line(d.reed, '#A9C28E', 'opacity="0.8"')}${line(d.wave, '#7FA0B4', 'opacity="0.6"')}</g>
<g class="mnames" opacity="0.75">${labels}</g>
<rect class="mfog" x="-40" y="-40" width="${W + 80}" height="${H + 80}" fill="#0B1016" opacity="0.55" mask="url(#mfog)"/></svg>`;
  }
  // Paint the land into a canvas once, at a resolution that stays crisp when you zoom in.
  function bake(A) {
    if (cache.baking || cache.canvas || typeof document === 'undefined') return;
    if (/jsdom/i.test((window.navigator || {}).userAgent || '')) return;   // the test browser cannot paint; it keeps the SVG
    const c = document.createElement('canvas'), ctx = c.getContext && c.getContext('2d');
    if (!ctx || typeof Image === 'undefined') return;
    // Sharp up to the closest zoom (3.5×) on most phones; at most 7 pixels per map point (about 10 million
    // pixels in all), which phones can still hold in memory.
    const px = Math.min(7, Math.max(3, Math.ceil((window.devicePixelRatio || 1) * 2.5)));
    cache.baking = true;
    const img = new Image();
    img.onload = () => {
      c.width = A.w * px; c.height = A.h * px;
      try { ctx.drawImage(img, 0, 0, c.width, c.height); } catch (e) { cache.baking = false; return; }
      c.className = 'mland'; c.setAttribute('aria-hidden', 'true');
      cache.canvas = c; cache.baking = false;
      const slot = document.getElementById('mterrain'); if (slot) { slot.innerHTML = ''; slot.appendChild(c); }
    };
    img.onerror = () => { cache.baking = false; cache.failed = true; };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(landSvg(A, px));
  }
  window.MAP_ART = {
    // The land: inside #mterrain. Uses the painted canvas when it is ready, else the SVG.
    mount(el) {
      const A = window.MAPART; if (!el || !A) return;
      if (cache.canvas) { el.innerHTML = ''; el.appendChild(cache.canvas); return; }
      el.innerHTML = landSvg(A);
      if (!cache.failed) bake(A);
    },
    overlay(known) { return window.MAPART ? overlaySvg(window.MAPART, known) : ''; },
    // For tests: the same seed gives the same map.
    _detail() { cache.detail = null; return detailPaths(window.MAPART); },
    _land() { cache.shapes = null; return landSvg(window.MAPART); }
  };
})();
