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
      g = require('../game').game(null, { random: random(o.seed) });
      if (o.start === 'world') {
        g.start({ name: 'Ylva' }).at('chapter_end', (s) => (s.flags.outcome = 'The True Light'));
        g.q('#toworld').click();
        g.settle();
      } else g.q('[data-new]').click();
    }
    let taps, known;
    const missions = [];
    return {
      missions,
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
