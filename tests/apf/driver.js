const { random, classify } = require('./player');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
// Identical observation for both drivers. Never expose the full save to the policy.
function observe(w = window) {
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
    nav: e.dataset.nav,
    choice: e.matches('.choice,.evopt,[data-f]'),
    label: clean(e.getAttribute('aria-label') || e.textContent || e.id || e.className).slice(0, 140),
  }));
  const place = S?.scene || 'intro';
  return {
    telemetry: {
      map: {
        points: Object.entries(w.WORLD?.places || {}).map(([id, { name, x, y }]) => ({ id, name, x, y })),
        roads: (w.WORLD?.routes || []).map(({ a, b }) => [a, b]),
      },
      cls: S?.cls,
      scene: S?.scene,
      passed: S?.passed?.title,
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
async function open(o) {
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
      g = require('../game').game(null, {
        random: random(o.seed),
        fate: o.fate == null ? null : random(o.fate),
        realStart: o.realStart,
      });
      if (o.start === 'world') {
        g.start({ name: 'Ylva' }).at('chapter_end', (s) => (s.flags.outcome = 'The True Light'));
        g.q('#toworld').click();
        g.settle();
      } else g.q('[data-new]').click();
    }
    let taps, known, telemetry;
    const missions = [];
    return {
      missions,
      get snapshot() {
        return telemetry;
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
              ')();taps.forEach((e,i)=>e.dataset.apf=i);return s})()',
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
        for (const a of s.actions) a.kind = classify(a);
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
module.exports = { open };
