// The Skills page: the tree of your class, with its three branches, to drag and zoom, and the card of a skill.
// What a skill costs and when you may learn it stands in js/engine.js (experience & talents), the skills in data/rules.js.
//
// E is what the engine lends: E.S is the hero being played. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).treeView = function (E) {
  const {
    canLearn, perkSource, R, $, ui, esc, pname, perkIcon, pickAt, L, screen, hud, nav, bindChrome, picImg, perkCost,
    pdesc, learn, save
  } = E;

  // ---------- skill tree ----------
  // Your class in the middle, three paths outwards (design study, boards 08b). Every step of a path is a fork: choose
  // one of two, and both lines meet again in the diamond before the next step. Your folk's own path runs straight down,
  // with your origin skill at its end. Drag, pinch or use the buttons to move; tap a talent to see its fork from close
  // by and choose. All measures are those of the design (a 390 × 655 board) and grow or shrink with the screen.
  const TREE = { rad: [112, 214, 316, 424], joint: [0, 163, 265, 370], off: 52, ang: [-90, 45, 135].map(a => a * Math.PI / 180), folkY: i => 186 + i * 76, w: 390, h: 655, fit: { x: 195, y: 338, z: 0.53 }, min: 0.45, max: 1.5, near: 0.8 };
  const CLASS_ICON = { fighter: 'swords', mage: 'flame', rogue: 'mask', ranger: 'target', alchemist: 'flask' };
  const anA = w => (/^[AEIOU]/.test(w) ? 'an ' : 'a ') + w;
  let TREEV = null, TREELAST = null, TREEFOR = null;      // where you look (null: the whole tree), where you looked before, and whose tree it is
  const n1 = n => Math.round(n * 10) / 10;
  const treeAt = (p, s, o) => { const a = TREE.ang[p], u = [Math.cos(a), Math.sin(a)], side = (o ? 1 : -1) * (p === 1 ? -1 : 1) * TREE.off; return [u[0] * TREE.rad[s] - u[1] * side, u[1] * TREE.rad[s] + u[0] * side]; };
  const treeJoint = (p, s) => [Math.cos(TREE.ang[p]) * TREE.joint[s], Math.sin(TREE.ang[p]) * TREE.joint[s]];
  const talentState = id => { if (E.S.perks.includes(id)) return 'own'; const c = canLearn(E.S, id); return c.ok ? 'can' : c.closed ? 'closed' : 'lock'; };
  // Where a talent sits in the tree, to look at its fork from close by.
  function treeSpot(id) {
    const src = perkSource(E.S, id), p = src && src.kind === 'class' ? R.classes[E.S.cls].branches.indexOf(src.branch) : -1;
    if (p >= 0) { const a = treeAt(p, src.tier - 1, 0), b = treeAt(p, src.tier - 1, 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    const i = R.races[E.S.race].branch.indexOf(id); return [0, TREE.folkY(i < 0 ? R.races[E.S.race].branch.length : i)];
  }
  function treeBox() { const e = $('#treepan'), w = (e && e.clientWidth) || TREE.w, h = (e && e.clientHeight) || TREE.h; return { w, h, k: Math.min(w / TREE.w, h / TREE.h) }; }
  function treeLook(x, y, z, sy) { const b = treeBox(), s = z * b.k; return { z: s, x: b.w / 2 - x * s, y: sy * b.h / TREE.h - y * s }; }
  const treeFit = () => { const b = treeBox(), z = TREE.fit.z * b.k; return { z, x: b.w * TREE.fit.x / TREE.w, y: b.h * TREE.fit.y / TREE.h }; };
  function treeShow(v, glide) {
    const w = $('#treeworld'), m = $('#treemain'); if (!w) return; const b = treeBox();
    w.style.transition = glide ? '' : 'none'; w.style.transform = `translate(${n1(v.x)}px, ${n1(v.y)}px) scale(${Math.round(v.z * 1000) / 1000})`;
    w.style.setProperty('--inv', Math.round(1000 * b.k / Math.max(v.z, TREE.min * b.k)) / 1000); m.classList.toggle('near', v.z >= TREE.near * b.k); TREELAST = v;
  }
  function treeView() {
    E.VIEW = 'hero'; E.heroTab = 'skills';
    E.SCREEN = 'skills';
    const who = E.S.slot + E.S.cls + E.S.name; if (TREEFOR !== who) { TREEFOR = who; TREEV = TREELAST = null; }
    const paths = R.classes[E.S.cls].branches, folk = R.races[E.S.race].branch, originId = R.backgrounds[E.S.bg].perk;
    const sel = E.SEL && /^(perk|origin):/.test(E.SEL) ? E.SEL.split(':')[1] : null, selFork = sel && perkSource(E.S, sel) ? [sel, perkSource(E.S, sel).other] : [sel];
    const lines = { own: '', can: '', dim: '', off: '', folk: '', folkDim: '', gem: '', gemDim: '' };
    const seg = (A, B) => `M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}`, dia = (x, y, r) => `M${n1(x)} ${n1(y - r)}L${n1(x + r)} ${n1(y)}L${n1(x)} ${n1(y + r)}L${n1(x - r)} ${n1(y)}Z`;
    const node = (id, at, w, state, tint, o = {}) => { const shift = o.shift || [0, 0], my = n1(at[1] + (shift[1] ? -1 : 1) * (w / 2 + (o.mastery ? 15 : 7)));
      const word = { own: ui('learned'), can: ui('canLearn'), lock: ui('lockedW'), closed: ui('closedW') }[state];
      return `<button class="tn ${state} ${o.mastery ? 'mastery' : ''} ${selFork.includes(id) ? 'sel' : ''}" data-sel="${o.icon ? 'origin' : 'perk'}:${id}" aria-label="${esc(pname(id))}, ${esc(word)}" style="left:${n1(at[0])}px;top:${n1(at[1])}px;width:${w}px;height:${w}px;margin:${-w / 2}px 0 0 ${-w / 2}px;--t:${tint}"><span class="tnb"></span>${ico(o.icon || perkIcon(id), o.mastery ? 27 : w > 45 ? 24 : 20, { own: '#141A22', can: '#F3EBDA', lock: '#8FA3B0', closed: '#4A5966' }[state], 1.7)}</button>
      <span class="tnl ${state}" style="left:${n1(at[0] + shift[0])}px;top:${my}px;transform:translateY(${shift[1] ? '-100%' : '0'})">${esc(pname(id))}</span>`; };
    const nodes = paths.map((b, p) => R.branches[b].map((fork, s) => {
      const pick = pickAt(E.S, b, s + 1), J = treeJoint(p, s), K = s < 3 ? treeJoint(p, s + 1) : null;
      if (s) lines[pickAt(E.S, b, s) ? 'gem' : 'gemDim'] += dia(J[0], J[1], 8);
      return fork.map((id, o) => { const N = treeAt(p, s, o), st = talentState(id), kind = st === 'own' ? 'own' : st === 'closed' ? 'off' : st === 'can' ? 'can' : 'dim';
        lines[kind] += seg(J, N); if (K) lines[kind === 'can' ? 'dim' : kind] += seg(N, K);
        // The name goes where no line runs: outwards on the upper path, above the outer talent of the lower ones.
        const shift = p === 0 ? [o ? 14 : -14, 0] : Math.abs(N[0]) > Math.abs(N[1]) ? [0, 1] : [s ? 0 : Math.sign(N[0]) * 8, 0];
        return node(id, N, s === 3 ? 50 : 52, st, '#E0A040', { mastery: s === 3, shift }); }).join('');
    }).join('')).join('')
      + folk.map((id, i) => { const y = TREE.folkY(i); lines[E.S.perks.includes(id) ? 'folk' : 'folkDim'] += `M0 ${i ? y - 55 : 48}V${y - 21}`; return node(id, [0, y], 42, talentState(id), '#5E9A9B'); }).join('')
      + node(originId, [0, TREE.folkY(folk.length)], 42, 'own', '#8C7BB8', { icon: 'map' });
    const line = (d, attrs) => d ? `<path d="${d}" fill="none" ${attrs}></path>` : '';
    const rings = TREE.rad.map((q, i) => { const x = 26 + Math.sqrt(q * q / 2 - 676); return `<span class="tring" style="left:${n1(x)}px;top:${n1(52 - x)}px">${ui('lv')} ${R.tiers[i + 1].level}</span>`; }).join('');
    const titles = paths.map((b, p) => `<button class="tpath ${p ? 'low' : ''}" data-path="${p}" style="left:${[0, 255, -255][p]}px"><span>${esc(L().branches[b])}</span><small>${esc(L().masteries[b])}</small></button>`).join('');
    const zbtn = (id, label, icon) => `<button class="tzoom" id="${id}" aria-label="${esc(label)}">${ico(icon, 20, '#F2C46E')}</button>`;
    const legend = [['deck', 'deck'], ['swords', 'attack'], ['shield', 'body'], ['compass', 'story']].map(([i, k]) => `<span>${ico(i, 14, '#C9A56A')}${esc(ui('kind_' + k))}</span>`).join('');
    $('#app').innerHTML = screen(`${hud('solid')}<div class="treetabs">${E.heroTabs()}</div><main class="main treemain" id="treemain">
    <div class="treepan" id="treepan"><div class="treeworld" id="treeworld">
      <span class="tstars" aria-hidden="true" style="box-shadow:${treeStars(E.S.cls)}"></span>
      <svg aria-hidden="true" width="1200" height="1200" viewBox="-600 -600 1200 1200" class="tlines">
        <g fill="none" stroke="#C99A4A" stroke-opacity="0.2"><circle r="112" stroke-width="1.4"></circle><circle r="214" stroke-width="1.4"></circle><circle r="316" stroke-width="1.4"></circle><circle r="424" stroke-width="1.6"></circle><circle r="432" stroke-width="1" stroke-dasharray="2 9"></circle></g>
        ${line(lines.off, 'stroke="#2C3844" stroke-width="2"')}${line(lines.dim, 'stroke="#465666" stroke-width="2.5" stroke-dasharray="3 7" stroke-linecap="round"')}${line(lines.can, 'stroke="#C99A4A" stroke-width="3" stroke-linecap="round"')}${line(lines.own, 'stroke="#E0A040" stroke-opacity="0.28" stroke-width="13" stroke-linecap="round"')}${line(lines.own, 'stroke="#F2C46E" stroke-width="4.5" stroke-linecap="round"')}${line(lines.folkDim, 'stroke="#465666" stroke-width="2.5" stroke-dasharray="3 7" stroke-linecap="round"')}${line(lines.folk, 'stroke="#5E9A9B" stroke-width="4.5" stroke-linecap="round"')}
        ${lines.gemDim ? `<path d="${lines.gemDim}" fill="#141A22" stroke="#465666" stroke-width="2"></path>` : ''}${lines.gem ? `<path d="${lines.gem}" fill="#F2C46E" stroke="#7A4A10" stroke-width="1.5"></path>` : ''}</svg>
      ${rings}${treeCore()}${nodes}${titles}</div></div>
    <div class="tscrim" aria-hidden="true"></div>
    <div class="thead"><span>${ui('classTreeW')}</span><h1 class="h1">${esc(L().classes[E.S.cls].name)}</h1></div>
    <span class="ptspill treepts"><span></span>${E.S.talentPts === 1 ? ui('pointOne') : ui('pointsN', { n: E.S.talentPts })}</span>
    ${sel ? treeSheet(sel) : `<div class="tzooms">${zbtn('tzin', ui('zoomIn'), 'plus')}${zbtn('tzout', ui('zoomOut'), 'minus')}${zbtn('tzfit', ui('wholeTree'), 'fit')}</div>${E.S.treeNews ? `<section class="tsheet" id="treenews"><p>${esc(ui('treeNews', { n: E.S.talentPts }))}</p><button class="btn-dark" id="treeok">${ui('treeNewsOk')}</button></section>` : ''}<div class="tlegend">${legend}</div>`}</main>${nav()}`);
    bindTree(sel); E.bindHeroTabs(); bindChrome();
  }
  // The middle of the tree: the picture of your class on a dark stone; as long as it has none, its icon on a gold one.
  // CORE_FIT: how wide each picture is (in % of the middle), so that it stays inside the stone with room around it.
  // A round one can be larger than one that runs from corner to corner. Measured in tests/quest-start.test.js.
  const CORE_FIT = { fighter: 57, mage: 77, ranger: 48, rogue: 53, alchemist: 71 };
  function treeCore() {
    const src = (window.IMAGES || {})['class_' + E.S.cls];
    return `<div class="tcore ${src ? 'pic' : ''}"><span></span>${src ? picImg(src, CORE_FIT[E.S.cls]) : ico(CLASS_ICON[E.S.cls], 46, '#141A22', 1.6)}</div>`;
  }
  // The stars behind the tree: always the same ones for a class.
  const TSTARS = {};
  function treeStars(cls) {
    if (TSTARS[cls]) return TSTARS[cls]; let q = [...cls].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 2147483647; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
    return TSTARS[cls] = Array.from({ length: 150 }, () => `${Math.round(rnd() * 1040 - 520)}px ${Math.round(rnd() * 1080 - 560)}px 0 ${rnd() > 0.67 ? 0.6 : 0}px rgba(231,236,239,${[0.18, 0.3, 0.5][Math.floor(rnd() * 3)]})`).join(',');
  }
  // The parchment at the bottom: the two talents of a fork side by side, or one of your folk or origin.
  function treeSheet(id) {
    const src = perkSource(E.S, id), race = src && src.kind === 'race', cost = src ? perkCost(src) : 0, ptsW = cost === 1 ? ui('pointOne') : ui('pointsN', { n: cost });
    const kindW = { deck: 'deck', swords: 'attack', shield: 'body', compass: 'story', star: 'body' };
    const card = x => { const st = talentState(x), c = canLearn(E.S, x), icon = src ? perkIcon(x) : 'map';
      return `<div class="tcard ${st}" data-card="${x}"><span class="tkind">${ico(icon, 14, '#7A4A10', 1.8)}${esc(src ? ui('kind_' + (kindW[icon] || 'body')) : ui('origin'))}</span><span class="tname">${esc(pname(x))}</span><span class="ttext">${esc(pdesc(x))}</span><span style="flex-grow:1"></span>${st === 'can' ? `<button class="tlearn" ${x === id ? 'id="learn"' : ''} data-learn="${x}">${ui(cost === 1 ? 'learnCost' : 'learnCosts', { n: cost })}</button>` : `<span class="tstat">${st === 'own' ? ui('learned') : esc(c.why)}</span>`}</div>`; };
    const fork = src && src.kind === 'class' ? R.branches[src.branch][src.tier - 1] : [id], pick = fork.length > 1 && fork.some(x => E.S.perks.includes(x));
    const where = !src ? `${ui('origin')} · ${L().backgrounds[E.S.bg].name}` : race ? `${ui('race2')} · ${ptsW}` : `${L().branches[src.branch]} · ${src.tier === 4 ? ui('masteryW') : ui('stepN', { n: src.tier })} · ${ui('lv')} ${R.tiers[src.tier].level} · ${ptsW}`;
    const head = !src ? ui('originSkill') : race ? L().races[E.S.race].name : src.tier === 4 ? ui('becomeA', { m: anA(L().masteries[src.branch]) }) : ui('chooseOne');
    const note = !src ? ui('originNote') : race ? ui('folkNote') : pick ? ui('madeChoice') : src.tier === 4 ? ui('oneMastery') : ui('otherCloses');
    return `<section class="tsheet" id="pop" aria-label="${esc(pname(id))}">${corners()}<div class="tshead"><div><span>${esc(where)}</span><b>${esc(head)}</b></div><button id="popclose" aria-label="${ui('close')}">${ico('close', 20, '#5A4632', 1.9)}</button></div>
    <div class="tcards">${fork.map(card).join('')}${fork.length > 1 ? `<span class="tor" aria-hidden="true">${ui('orW')}</span>` : ''}</div><p>${esc(note)}</p></section>`;
  }
  function bindTree(sel) {
    const pan = $('#treepan'), zmin = () => TREE.min * treeBox().k, zmax = () => TREE.max * treeBox().k;
    // Glide from where you looked to where you look now: the page was drawn again, so start from the old spot.
    const from = TREELAST, to = sel ? treeLook(...treeSpot(sel), 1.05, 178) : TREEV || treeFit();
    if (from && (from.x !== to.x || from.y !== to.y || from.z !== to.z)) { treeShow(from); void pan.offsetWidth; treeShow(to, true); } else treeShow(to);
    let v = to, moved = 0, pts = new Map(), last = null;
    const set = (nv, glide) => { v = nv; TREEV = nv; treeShow(nv, glide); };
    const zoom = (f, cx, cy, glide) => { const z = Math.max(zmin(), Math.min(zmax(), v.z * f)), q = z / v.z; set({ z, x: cx - (cx - v.x) * q, y: cy - (cy - v.y) * q }, glide); };
    const choose_ = key => { E.SEL = key; if (!key) TREEV = null; treeView(); };
    document.querySelectorAll('.tn').forEach(b => b.onclick = () => choose_(b.dataset.sel));
    document.querySelectorAll('[data-path]').forEach(b => b.onclick = () => { const a = TREE.ang[+b.dataset.path]; if (E.SEL) { E.SEL = null; TREEV = treeLook(Math.cos(a) * 240, Math.sin(a) * 240, 0.95, 320); return treeView(); } set(treeLook(Math.cos(a) * 240, Math.sin(a) * 240, 0.95, 320), true); });
    document.querySelectorAll('[data-learn]').forEach(b => b.onclick = () => { E.S.treeNews = false; learn(E.S, b.dataset.learn); treeView(); });
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; }, mid = f => () => { const b = treeBox(); zoom(f, b.w / 2, b.h / 2, true); };
    on('#popclose', () => choose_(null)); on('#tzin', mid(1.35)); on('#tzout', mid(1 / 1.35)); on('#tzfit', () => { set(treeFit(), true); TREEV = null; });
    on('#treeok', () => { E.S.treeNews = false; save(); treeView(); });
    const where = () => { const a = [...pts.values()], r = pan.getBoundingClientRect(), x = a.reduce((n, p) => n + p.x, 0) / a.length - r.left, y = a.reduce((n, p) => n + p.y, 0) / a.length - r.top; return { x, y, d: a.length > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0 }; };
    pan.onpointerdown = e => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) moved = 0; last = where(); };
    pan.onpointermove = e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const now = where();
      moved += Math.hypot(now.x - last.x, now.y - last.y) + Math.abs(now.d - last.d); if (moved < 6) { last = now; return; }
      if (!pan.hasPointerCapture(e.pointerId)) try { pan.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is gone */ }
      if (now.d && last.d) zoom(now.d / last.d, now.x, now.y);
      const b = treeBox(), lim = (n, a, c) => Math.max(a, Math.min(c, n)), far = 440 * v.z;      // the tree never leaves the screen
      set({ z: v.z, x: lim(v.x + now.x - last.x, -far + b.w * 0.2, far + b.w * 0.8), y: lim(v.y + now.y - last.y, -far + b.h * 0.2, far + b.h * 0.8) }); last = now;
    };
    const up = e => { pts.delete(e.pointerId); if (pts.size) last = where(); };
    pan.onpointerup = up; pan.onpointercancel = up;
    if (pan.__click) { pan.removeEventListener('click', pan.__click, true); pan.removeEventListener('wheel', pan.__wheel); }   // the page is reused
    pan.__click = e => { if (moved >= 6) { moved = 0; e.stopPropagation(); e.preventDefault(); } };
    pan.addEventListener('click', pan.__click, true);
    pan.__wheel = e => { e.preventDefault(); const r = pan.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * 0.002), e.clientX - r.left, e.clientY - r.top); };
    pan.addEventListener('wheel', pan.__wheel, { passive: false });
  }

  return {
    treeView, CORE_FIT
  };
};
