const { readScreen, interpret } = require('./visible');
const { random, classify } = require('./player');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
// Identical observation for both drivers. Never expose the full save to the policy.
function observe(w = window, read = readScreen) {
  const d = w.document,
    S = w.__ysmund.S,
    app = d.querySelector('#app');
  const clean = (t) => t.replace(/\s+/g, ' ').trim();
  const elements = [
    ...app.querySelectorAll(
      'button,[data-sel],[data-shop],[data-c],[data-r],[data-b],[data-f],.pickcard,#flipcard,.choice,.evopt',
    ),
  ].filter(
    (e) =>
      !e.closest('[disabled],[hidden],[aria-disabled=true],[inert]') &&
      e.style.display !== 'none' &&
      (!w.chrome || e.getClientRects().length),
  );
  const taps = elements.filter((e) => !elements.some((o) => o !== e && o.contains(e)));
  const actions = taps.map((e) => ({
    id: e.id,
    main: e.matches('.choice.start'),
    ref: e.id || e.getAttribute('data-c') || e.dataset.nav || e.getAttribute('data-f'),
    nav: e.dataset.nav,
    choice: e.matches('.choice,.evopt,[data-f]'),
    label: clean(e.getAttribute('aria-label') || e.textContent || e.id || e.className).slice(0, 140),
  }));
  const main =
    d.querySelector('[data-qopen="main"]') ||
    taps.find((e) => e.matches('[data-qopen]') && /Main quest/i.test(e.textContent));
  const card = main?.matches('[aria-expanded="true"]') ? main.nextElementSibling : null;
  const objective = card?.querySelector(
    ':scope > div:first-of-type > div > span:last-child:not([style*="line-through"])',
  );
  const clock = d
    .querySelector('#hMenu')
    ?.parentElement?.nextElementSibling?.textContent?.match(/(\d+) nights/i);
  const visible = {
    screen: read(app, taps, objective),
    locks: Array.from(app.querySelectorAll('.choice.locked:disabled'))
      .filter(
        (e) =>
          !e.closest('[hidden],[aria-hidden=true]') &&
          e.style.display !== 'none' &&
          (!w.chrome || e.getClientRects().length),
      )
      .map((e) => ({ main: e.matches('.start'), text: clean(e.textContent).slice(0, 160) })),
    hero: !!d.querySelector('.abil'),
    raise: taps.findIndex((e) => e.matches('button[data-act="raise"]')),
    offers: taps.map((e) => {
      if (!e.matches('button[data-d="1"]')) return null;
      const row = e.closest('.mrow');
      if (!row) return null;
      const price = Number(row.querySelector('.mprice')?.textContent?.trim());
      const line = row.textContent;
      const buyer = line.match(/Fetches (\d+) in (.+?)(?:\d+ in stock|In stock|Sold out|$)/i);
      const paid = line.match(/You paid (\d+)/i);
      return {
        price,
        margin: paid ? price - Number(paid[1]) : buyer ? Number(buyer[1]) - price : null,
        route: buyer?.[1] ? line.slice(line.indexOf('Fetches'), line.indexOf('Fetches') + 65) : '',
      };
    }),

    openMain: main?.matches('[aria-expanded="false"]') ? taps.indexOf(main) : -1,
    journal: !!d.querySelector('[data-qopen], [data-qtab]'),
    objective: objective?.textContent,
    nights: clock ? Number(clock[1]) : null,
    recipes: taps.flatMap((e, i) => (e.matches('[data-rc]:not(.on),[data-st]:not(.on)') ? [i] : [])),
  };
  const place = S?.scene || 'intro';
  return {
    visible,
    telemetry: {
      map: {
        points: Object.entries(w.WORLD?.places || {}).map(([id, { name, x, y }]) => ({ id, name, x, y })),
        roads: (w.WORLD?.routes || []).map(({ a, b }) => [a, b]),
      },
      cls: S?.cls,
      chapters: S?.chapters?.map((c) => c.n),
      scene: S?.scene,
      passed: S?.passed?.title,
      passedChapter: S?.passed?.chapter,
      side: Object.keys(S?.quests || {}).filter(
        (id) =>
          S.quests[id] === 'done' &&
          Object.values(w.CHAPTERS || {}).some((c) => /^Side quest/i.test(c.quests?.[id]?.type || '')),
      ),
      outcome: S?.flags?.outcome,
      race: S?.race,
      bg: S?.bg,
      skills: S?.skills,
      rune: S?.flags?.sparkrune_learned,
      perks: S?.perks,
      edges: S?.fight?.perks,
      conditions: S?.conditions,
      rep: S?.rep,
      gear: S?.gear,
      cart: S?.cart?.kind,
      act: S?.chapter,
      city: S?.world ? S.place : null,
      day: S?.time?.day ?? S?.day,
      hp: S?.hp,
      gold: S?.gold,
      xp: S?.xp,
      level: S?.level,
      fight: S?.fight?.key,
      enemies: S?.fight?.enemies?.map((x) => [x.id, x.hp]),
      victory: !!S?.fight?.over,
      round: S?.fight?.round,
      stats: S?.stats,
      cost: S?.cart?.cost,
      phase: S?.time?.phase,
      flags: S?.flags,
      recipes: S?.recipes,
      known: S?.known,
      goods: S?.cart?.goods,
      items: S?.items,
      materials: S?.mats,
      made: S?.made,
      quests: S?.quests || {},
    },
    completed: Object.keys(S?.quests || {}).filter((id) => S.quests[id] === 'done'),
    place,
    body: clean(app.textContent).slice(0, 2400),
    named: !!d.querySelector('#nm')?.value,
    hp: S?.hp,
    gold: S?.gold,
    level: S?.level,
    day: S?.time?.day ?? S?.day,
    world: !!S?.world,
    actions,
    taps,
  };
}
function stream(seed) {
  let draw = random(seed),
    count = 0;
  const next = () => {
    count++;
    return draw();
  };
  next.count = () => count;
  next.seek = (n) => {
    if (!Number.isSafeInteger(n) || n < 0 || n > 10000000) throw Error('Ongeldige RNG-positie');
    draw = random(seed);
    count = 0;
    while (count < n) next();
  };
  return next;
}
async function open(o, restore) {
  const draws = stream(o.seed),
    fate = o.fate == null ? null : stream(o.fate);
  let g, browser, page;
  const errors = [];
  try {
    if (o.browser) {
      const { chromium } = require('playwright');
      browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: !o.live });
      page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text());
      });
      await page.route(/^https?:/, (r) => r.abort());
      await page.addInitScript({
        content:
          'Math.random=(' +
          random.toString() +
          ')(' +
          o.seed +
          ');localStorage.setItem("ysmund_prefs",JSON.stringify({tips:false}));localStorage.setItem("ysmund_news","__seen__")',
      });
      await page.goto(pathToFileURL(path.resolve(__dirname, '../../index.html')).href);
      await page.locator('[data-new]').first().click({ timeout: 4000 });
    } else {
      g = require('../game').game(restore ? { 0: restore.state } : null, {
        random: draws,
        fate,
        realStart: o.realStart,
      });
      if (restore) {
        const load = g.q('[data-load="0"]');
        if (!load) throw Error('Geen hervatbaar dagboek');
        load.click();
        draws.seek(restore.draws);
        fate?.seek(restore.fate);
      } else if (o.start === 'world') {
        g.start({ name: 'Ylva' }).at('chapter_end', (s) => (s.flags.outcome = 'The True Light'));
        g.q('#toworld').click();
        g.settle();
      } else g.q('[data-new]').click();
    }
    let taps, known, telemetry;
    const memory = {};
    const missions = [];
    return {
      missions,
      get snapshot() {
        return telemetry;
      },
      serialize() {
        return JSON.stringify({ state: g.S ?? null, draws: draws.count(), fate: fate?.count() });
      },
      async checkpoint() {
        const snapshot = () => JSON.parse(JSON.stringify(window.__ysmund.S ?? null));
        return page ? await page.evaluate(snapshot) : JSON.parse(JSON.stringify(g.S ?? null));
      },
      errors: g?.errors || errors,
      async read() {
        let s;
        if (page) {
          await page.waitForTimeout(o.live ? 350 : 80);
          s = await page.evaluate(
            '(()=>{document.querySelectorAll("[data-apf]").forEach(e=>delete e.dataset.apf);const {taps,...s}=(' +
              observe.toString() +
              ')(window,' +
              readScreen.toString() +
              ');taps.forEach((e,i)=>e.dataset.apf=i);return s})()',
          );
        } else {
          s = observe(g.w);
          taps = s.taps;
          delete s.taps;
        }
        // Exclude pre-completed quests and keep telemetry out of policy and replay hashes.
        if (!known) known = new Set(s.completed);
        for (const id of s.completed)
          if (!known.has(id)) {
            known.add(id);
            missions.push(id);
          }
        telemetry = structuredClone(s.telemetry);
        delete s.telemetry;
        delete s.completed;
        const ui = s.visible;
        ui.meaning = interpret(ui.screen, memory);
        delete ui.screen;
        for (const a of s.actions) a.kind = classify(a);
        // Preserve the original replay hash. These hints come exclusively from rendered controls.
        Object.defineProperty(s, 'visible', { enumerable: false });
        return s;
      },
      async click(i) {
        if (!page) return taps[i].click();
        await page
          .locator('[data-apf="' + i + '"]')
          .first()
          .click({ timeout: 2500 });
      },
      async capture(file) {
        if (page) await page.screenshot({ path: file, timeout: 3000 });
      },
      async close() {
        g?.w.close();
        await browser?.close();
      },
    };
  } catch (e) {
    g?.w.close();
    await browser?.close();
    throw e;
  }
}
module.exports = { open, observe };
