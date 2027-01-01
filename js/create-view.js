// Making a hero, in four steps: your folk, your origin, your class, and then your name and points.
// The folks stand in a row and the one you pick steps forward. After that your hero stays on the screen, with a place for
// the origin and one for the class, so that you see them grow. The design: "Ysmund onboarding", round 4.
//
// Every point in an ability is a diamond in the colour of where it comes from: gold is your folk, purple your origin, green
// your class, black your own (.dia in index.html).
//
// E is what the engine lends. See PART in js/engine.js.
(window.PARTS = window.PARTS || {}).createView = function (E) {
  const { R, L, ui, $, esc, sname, iname, pname, pdesc, goldBtn, itemIcon, refPic, chipRows, faceSlot, heroPic, badName, validName, beginHero, title } = E;

  const NAME_POOL = { human: ['Ylva Snowdaughter', 'Hakon Grey', 'Brenna Holt'], rimeborn: ['Ilvi Frostmere', 'Saevar Pale', 'Siv Hollow'], frogfolk: ['Boorum Reedwater', 'Ooma Glub', 'Mossgullet'], felari: ['Sarisha Velo', 'Mirren Quill', 'Velo Ashtail'], drakkin: ['Korrath Ember', 'Vashka Draeg', 'Draeg Ironscale'] };
  const SOURCES = ['folk', 'origin', 'class'];
  const IM = id => (window.IMAGES || {})[id];
  const pic = (id, cls, alt) => IM(id) ? `<img class="${cls}" src="${esc(IM(id))}" alt="${esc(alt || '')}">` : '';
  const dia = from => `<i class="dia ${from}"></i>`;
  const lab = t => `<h3 class="lab mklab">${esc(t)}</h3>`;

  function create(slotN) {
    const st = { step: 1, name: '', race: 'human', bg: 'sailor', cls: 'fighter', extra: {}, nameErr: '' };
    const titles = [ui('chooseFolk'), ui('chooseOrigin'), ui('chooseClass'), ui('nameYou')];
    const rule = k => k === 'folk' ? R.races[st.race] : k === 'origin' ? R.backgrounds[st.bg] : R.classes[st.cls];
    const words = k => k === 'folk' ? L().races[st.race] : k === 'origin' ? L().backgrounds[st.bg] : L().classes[st.cls];
    const emblem = k => k === 'origin' ? 'origin_' + st.bg : 'class_' + st.cls;
    const shortOf = l => l.short || l.name;
    const free = () => R.freePoints + (R.races[st.race].freePoints || 0);
    const used = () => Object.values(st.extra).reduce((a, b) => a + b, 0);
    // Where every point in an ability comes from, as far as you have chosen: ['folk', 'class', 'class', 'own'].
    const points = k => [...SOURCES.slice(0, st.step).flatMap(s => Array((rule(s).skills || {})[k] || 0).fill(s)), ...Array(st.extra[k] || 0).fill('own')];
    // Another choice can leave you with more points than you have, or with more in one ability than you may start with.
    const trim = () => Object.keys(st.extra).reverse().forEach(k => { while (st.extra[k] && (used() > free() || (st.step === 4 && points(k).length > R.createMax))) st.extra[k]--; if (!st.extra[k]) delete st.extra[k]; });

    // ---------- pieces ----------
    const chip = (text, kind, item) => { const p = item && refPic('item:' + item);
      return item ? `<button type="button" data-info="item:${item}" class="chip tap mkchip ${kind}">${p ? `<img src="${esc(p)}" alt="">` : ico(itemIcon(item), 13, 'currentColor')}<span class="ct">${esc(text)}</span></button>` : `<span class="chip mkchip ${kind}"><span class="ct">${esc(text)}</span></span>`; };
    const chips = k => { const r = rule(k), out = Object.entries(r.skills || {}).map(([a, v]) => chip(`${sname(a)} +${v}`, ''));
      if (r.freePoints) out.push(chip(ui('extraPoint'), 'gold')); if (r.treePoints) out.push(chip(ui('extraTalent'), 'gold'));
      if (r.hp) out.push(chip(`${ui('health')} ${k === 'class' ? r.hp : '+' + r.hp}`, 'hp'));
      if (r.gold) out.push(chip(`${r.gold} ${ui('crownsW').toLowerCase()}`, 'gold'));
      Object.values(r.gear || {}).forEach(i => out.push(chip(iname(i), 'gold', i)));
      Object.entries(r.items || {}).forEach(([i, n]) => out.push(chip(n > 1 ? `${n} × ${iname(i)}` : iname(i), 'gold', i)));
      return `<div>${chipRows(out)}</div>`; };
    const skillRows = k => k === 'folk' ? [ui('racialBranch'), rule(k).branch.map(id => [pname(id), pdesc(id)])] : k === 'origin' ? [ui('originSkill'), [[pname(rule(k).perk), pdesc(rule(k).perk)]]]
      : [ui('branches'), rule(k).branches.map(b => [L().branches[b], R.branches[b].map(f => [].concat(f).map(pname).join(' / ')).join(' → ')])];
    const legend = own => `${SOURCES.slice(0, st.step).filter(s => Object.keys(rule(s).skills || {}).length).map(s => `<span>${dia(s)}${esc(shortOf(words(s)))}</span>`).join('')}${own ? `<span>${dia('own')}${esc(ui('yourOwn'))}</span>` : ''}`;
    const soFar = () => `<section class="mksofar">${lab(ui('heroSoFar'))}<div class="mklegend"><em>${esc(ui('onePointFrom'))}</em>${legend(false)}</div>
      <div class="mktotals">${R.skills.filter(k => points(k).length).map(k => `<span>${esc(sname(k))}${points(k).map(dia).join('')}</span>`).join('')}</div>${rule('folk').freePoints ? `<p>${esc(ui('spareLater', { f: words('folk').name }))}</p>` : ''}</section>`;
    const tale = l => `<p>${esc(l.lore)}</p><p class="mkstory">${esc(l.story)}</p>`;
    // The place on your hero for the origin and the class: a question mark until you have chosen.
    const slotOf = k => { const has = st.step > SOURCES.indexOf(k), l = words(k); return `<span class="mkslot ${k} ${has ? '' : 'empty'}">${has ? pic(emblem(k), '', l.name) || esc(shortOf(l).slice(0, 1)) : '?'}</span>`; };

    // ---------- what you see above the paper ----------
    const figure = () => pic(heroPic(st), 'mkfig', words('folk').name) || `<span class="mknopic">${esc(words('folk').name)}</span>`;
    const lineup = () => `<div class="mkstage mkline">${Object.keys(R.races).map(id => { const on = id === st.race, n = L().races[id].name;
      return `<button class="mkstrip ${on ? 'on' : ''}" data-r="${id}" aria-pressed="${on}" aria-label="${esc(n)}">${pic(heroPic({ race: id }), 'mkfig')}<span class="mkname">${esc(n)}</span></button>`; }).join('')}</div>`;
    const tiles = () => { const o = st.step === 2, set = Object.keys(o ? R.backgrounds : R.classes), now = o ? st.bg : st.cls, T = o ? L().backgrounds : L().classes;
      return `<div class="mkstage mkbuild"><div class="mkhero">${figure()}<div class="mkslots">${slotOf('origin')}${slotOf('class')}</div></div>
        <div class="mktiles">${set.map(id => `<button class="mktile ${id === now ? 'on' : ''}" data-${o ? 'b' : 'c'}="${id}" aria-pressed="${id === now}">${pic((o ? 'origin_' : 'class_') + id, '')}<span>${esc(shortOf(T[id]))}</span></button>`).join('')}</div></div>`; };
    const bust = () => `<div class="mkstage mkbust">${figure()}${['origin', 'class'].map(k => `<div class="mkside ${k}">${slotOf(k)}<span>${esc(shortOf(words(k)))}</span></div>`).join('')}</div>`;

    // ---------- what stands on the paper ----------
    const choice = () => { const k = SOURCES[st.step - 1], l = words(k), [head, rows] = skillRows(k);
      return `<div><h2 class="mkh">${esc(l.name)}</h2><p class="mkdesc">${esc(l.desc)}</p></div>${chips(k)}<p>${esc(l.play)}</p>${st.step > 1 ? soFar() : ''}
        <section>${lab(head)}${rows.map(([n, d]) => `<p class="mkskill"><b>${esc(n)}:</b> ${esc(d)}</p>`).join('')}</section><section>${lab(ui(st.step === 1 ? 'lore' : 'yourStory'))}${tale(l)}</section>`; };
    const taleName = () => validName(st.name) ? st.name.trim().split(/\s+/)[0] : ui('yourHeroLow');
    const row = k => { const p = points(k), full = used() >= free() || p.length >= R.createMax;
      return `<div class="mkrow"><span class="mkab"><b>${esc(sname(k))}</b><small>${esc((L().skillDesc || {})[k] || '')}</small></span><span class="mkdots" role="img" aria-label="${p.length}">${Array.from({ length: Math.max(R.createMax, p.length) }, (_, i) => dia(p[i] || 'none')).join('')}</span>
        <button data-m="${k}" class="pmbtn mkminus" aria-label="${ui('lower')} ${esc(sname(k))}" ${st.extra[k] ? '' : 'disabled'}>${ico('minus', 16, '#8A5A1A')}</button><button data-p="${k}" class="pmbtn mkplus" aria-label="${ui('raiseL')} ${esc(sname(k))}" ${full ? 'disabled' : ''}>${ico('plus', 16, '#F2C46E')}</button></div>`; };
    const last = () => `<div><label for="nm" class="lab mklab">${esc(ui('callYou'))}</label><div class="mkname4"><input id="nm" value="${esc(st.name)}" placeholder="${esc(ui('namePh'))}" autocomplete="off" maxlength="30" aria-invalid="${!!st.nameErr}" aria-describedby="nmerr"><button id="rname">${esc(ui('random'))}</button></div><p id="nmerr" role="alert">${esc(st.nameErr)}</p></div>
      <div class="mklineage"><em>${esc([words('folk').name, words('origin').name.toLowerCase(), words('class').name.toLowerCase()].join(', '))}.</em><button id="totale" class="mklink">${esc(ui('readBackstory'))}</button></div>
      <section><div class="mkpoints">${lab(ui('abilityPoints'))}<span>${esc(ui('nLeft', { n: free() - used() }))}</span></div><div class="mklegend">${legend(true)}</div><div>${R.skills.map(row).join('')}</div></section>
      <section id="tale"><h2 class="mkh" id="talename" tabindex="-1">${esc(ui('storyOf', { n: taleName() }))}</h2>${SOURCES.map(k => `<div class="mkpart"><div class="mkparthead">${k === 'folk' ? `<span class="mkface">${faceSlot(st, 38, 9, words(k).name)}</span>` : slotOf(k)}<h3>${esc(words(k).name)}</h3></div>${tale(words(k))}</div>`).join('')}<button id="totop" class="mklink">${esc(ui('backToHero'))}</button></section>`;

    const glide = y => { const m = $('.main'), calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; if (m.scrollTo) m.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); else m.scrollTop = y; };
    // Another folk: the row stays where it is, so that one strip can close while the other opens. Only the text is new.
    const pickFolk = id => { if (id === st.race) return; st.race = id; trim();
      document.querySelectorAll('[data-r]').forEach(b => { const on = b.dataset.r === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      const m = $('.main'), y = m.scrollTop; m.innerHTML = `<div class="mkfresh">${choice()}</div>`; m.scrollTop = y; };
    const paint = () => {
      E.SCREEN = 'create:' + st.step; trim();
      const ready = st.step < 4 || validName(st.name);
      $('#app').innerHTML = `<div class="screen mk">
        <header style="position:relative;flex-shrink:0;z-index:3;padding:calc(var(--top) + 2px) 16px 12px;display:flex;align-items:center;gap:12px;background:#0E131A;border-bottom:1px solid #2A2418"><button id="cback" aria-label="${ui('back')}" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;border:1px solid #3A4856;background:none">${ico('back', 20, '#C9D6DE')}</button><div style="flex-grow:1;display:flex;flex-direction:column;gap:4px"><h1 class="h1" style="font-size:22px;color:#F3EBDA">${titles[st.step - 1]}</h1><div style="display:flex;gap:6px">${[1, 2, 3, 4].map(i => `<span style="flex:1 1 0;height:3px;border-radius:2px;background:${i <= st.step ? '#E0A040' : '#3A4856'}"></span>`).join('')}</div></div><span class="lab" style="color:#9FB0BC">${st.step} / 4</span></header>
        ${st.step === 1 ? lineup() : st.step < 4 ? tiles() : bust()}
        <div class="mkpaper"><div class="mktorn">${TORN}</div><main class="main">${st.step < 4 ? choice() : last()}</main></div>
        <div style="position:relative;flex-shrink:0;padding:12px 16px 28px;background:#0C1117;border-top:1px solid #3A2E1C">${st.step < 4 ? goldBtn(ui('continueTo', { t: titles[st.step] }), 'cnext') : `<button class="btn-gold" id="go" aria-disabled="${!ready}" style="${ready ? '' : 'opacity:0.55'}">${ico('arrow', 18, '#1B1208')}${ui('beginJourney')}</button>`}</div></div>`;
      const each = (q, f) => document.querySelectorAll(q).forEach(x => x.onclick = () => { f(x.dataset); paint(); });
      document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => pickFolk(b.dataset.r)); each('[data-b]', d => { st.bg = d.b; }); each('[data-c]', d => { st.cls = d.c; });
      each('[data-p]', d => { st.extra[d.p] = (st.extra[d.p] || 0) + 1; }); each('[data-m]', d => { st.extra[d.m]--; });
      $('#cback').onclick = () => { if (st.step > 1) { st.step--; paint(); } else title(); };
      if (st.step < 4) { $('#cnext').onclick = () => { st.step++; paint(); }; return; }
      const nm = $('#nm'), go = $('#go');
      nm.oninput = () => { st.name = nm.value; const ok = validName(st.name); go.setAttribute('aria-disabled', !ok); go.style.opacity = ok ? '' : '0.55'; $('#talename').textContent = ui('storyOf', { n: taleName() });
        if (ok && st.nameErr) { st.nameErr = ''; $('#nmerr').textContent = ''; nm.setAttribute('aria-invalid', 'false'); } };
      $('#rname').onclick = () => { const p = NAME_POOL[st.race].filter(n => n !== st.name); st.name = p[Math.floor(Math.random() * p.length)]; st.nameErr = ''; paint(); };
      $('#totale').onclick = () => { glide($('#tale').offsetTop - 6); $('#talename').focus({ preventScroll: true }); };
      $('#totop').onclick = () => glide(0);
      go.onclick = () => {
        if (!validName(st.name)) { st.nameErr = !st.name.trim() ? ui('needName') : badName(st.name) ? ui('nameBad') : ui('nameShort'); paint(); $('.main').scrollTop = 0; $('#nm').focus(); return; }
        beginHero(slotN, st.name.trim(), st.race, st.bg, st.cls, st.extra);
      };
    };
    paint();
  }

  return { create };
};
