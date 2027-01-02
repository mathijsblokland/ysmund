const test = require('node:test');
const assert = require('node:assert/strict');
const { JSDOM } = require('jsdom');
const { readScreen, interpret, advice } = require('./apf/visible');
const { preflight, watch, summarize } = require('./apf/understanding');
const { observe } = require('./apf/driver');
const { player, random, classify } = require('./apf/player');
function scan(html, mem = {}) {
  const { window: w } = new JSDOM('<div id="app">' + html + '</div>');
  const app = w.document.querySelector('#app');
  Object.defineProperty(w, '__ysmund', {
    get() {
      throw Error('private save read');
    },
  });
  try {
    return interpret(
      readScreen(app, Array.from(app.querySelectorAll('button:not(:disabled)')), app.querySelector('h2')),
      mem,
    );
  } finally {
    w.close();
  }
}
test('Public observations exclude saves, hidden labels, disabled controls and background buttons', () => {
  const x = scan(
    '<h2>Hidden objective</h2><button>Market</button><div aria-modal="true"><button>Cook it<span hidden>secret</span></button><button disabled>Open</button><div style="display:none"><button>Private</button></div></div>',
  );
  assert.equal(x.actions[0], null);
  assert.equal(x.actions[1].label, 'Cook it');
  assert.equal(x.actions[2], null);
  assert.equal(x.goal, undefined);
  assert.doesNotMatch(JSON.stringify(x), /secret|Private|Market|Hidden/);
});
test('Different visible shortages and margins change advice without a recipe or item ID', () => {
  const memory = {};
  const sheet = scan('<button class="cbox"><span>Ochre</span><span>1 / 4</span></button>', memory);
  assert.deepEqual(sheet.ingredients, [{ name: 'Ochre', have: 1, need: 4 }]);
  const actions = scan(
    '<button>Gather ochre</button><button>Gather bark</button><button>Unknown tool</button>',
    memory,
  ).actions;
  assert.ok(advice(actions[0], 'crafter', 0)[0] > advice(actions[1], 'crafter', 0)[0]);
  assert.equal(actions[2].type, 'unknown');
  const offer = (hint) =>
    scan(
      '<div class="mrow"><span>' +
        hint +
        '</span><span class="mprice">7</span><button>One more</button></div>',
    ).actions[0];
  assert.equal(offer('You paid 9').margin, -2);
  assert.equal(offer('Fetches 12 in Haven').margin, 5);
  assert.equal(offer('No buyer known').margin, null);
  assert.deepEqual(
    scan(
      '<button>A crate of fish</button><button>Open into 10 cod</button><button>Pack 10 into a crate</button>',
    ).actions.map((a) => a.type),
    ['crate', 'crate', 'crate'],
  );
});
test('New journal objective invalidates previous visible hints', () => {
  const mem = {};
  scan('<h2>Locate the beacon</h2><main><p>The beacon overlooks Ravenport.</p></main>', mem);
  const option = '<button class="choice">Visit Ravenport</button>';
  assert.equal(scan(option, mem).actions[0].match, 'ravenport');
  assert.equal(scan('<h2>Locate the tailor</h2>' + option, mem).actions[0].match, undefined);
});
test('Real workshop with supplies allows a crafter to choose, confirm, attempt and resolve the test', (t) => {
  const g = require('./game')
    .game()
    .start()
    .at('chapter_end', (s) => (s.flags.outcome = 'The True Light'));
  t.after(() => g.w.close());
  g.q('#toworld').click();
  g.settle();
  g.S.pendingCity = false;
  g.S.flags.craft_open = true;
  g.at('w_ysmund');
  g.w.H.learn(g.S, 'fish_stew');
  g.w.H.giveMat(g.S, 'cod', 2);
  g.w.H.giveMat(g.S, 'salt', 1);
  g.pick('Cook and craft');
  const brain = player('crafter', random(9), { seed: 9 }),
    memory = {};
  const steps = [];
  for (let i = 0; i < 4; i++) {
    const s = observe(g.w);
    s.visible.meaning = interpret(s.visible.screen, memory);
    delete s.telemetry;
    delete s.completed;
    s.actions.forEach((x) => (x.kind = classify(x)));
    const { i: index } = brain.choose(s);
    steps.push(s.visible.meaning.actions[index].type);
    s.taps[index].click();
  }
  assert.deepEqual(steps, ['recipe', 'make', 'make', 'resolve']);
});
test('Preflight recognizes actual journal, supplies, marketplace and crafting sheet', () => {
  const c = preflight();
  assert.deepEqual(c.warnings, []);
  assert.equal(Object.keys(c.checks).length, 4);
  assert.ok(c.sources['js/craft-view.js']);
});
test('Diagnostics retain long objectives, observations and rewards without changing rewards', () => {
  const run = { audit: { h3End: 20 }, missions: [] },
    capture = watch(run);
  const view = scan('<h2>Search the wharf</h2><button>Unknown thing</button>');
  for (const step of [1, 750, 1500, 3000]) {
    const e = { step, action: 'Inspect', place: 'port', reward: 17, flow: { net: { xp: 1 }, progress: [] } };
    capture(view, 0, e, {}, { gold: 3 });
    assert.equal(e.reward, 17);
  }
  capture.finish();
  const u = run.audit.understanding;
  assert.equal(u.objective.age, 2999);
  assert.equal(u.rewards[0].count, 4);
  assert.equal(u.afterH3.steps, 3);
  assert.deepEqual(
    u.marks.map((x) => x.step),
    [750, 1500, 3000],
  );
  const rows = ['baseline', 'evolve'].map((mode) => ({ mode, stop: 'limiet', task: mode, audit: run.audit }));
  const result = summarize(
    rows,
    { compatibility: { sources: { a: 1 } } },
    { compatibility: { sources: { b: 1 } } },
  );
  assert.equal(result.measured, 1);
  assert.equal(result.unknown[0].chosen, 4);
  assert.equal(result.marks[0].n, 1);
  assert.deepEqual(result.changed, ['a', 'b']);
  assert.ok(result.warnings.length);
  assert.equal(summarize([{ mode: 'baseline', audit: {} }], {}).measured, 0);
});
test('Game Health renders real coverage, changes, untrusted labels and old exports safely', () => {
  const fs = require('node:fs');
  const read = (f) => fs.readFileSync(require.resolve('./apf/' + f), 'utf8');
  const { window: w } = new JSDOM(read('health.html'), { runScripts: 'outside-only' });
  try {
    w.eval(read('health-ui.js') + '\nwindow.showCoverage = drawUnderstanding;');
    const el = (id) => w.document.getElementById(id);
    w.showCoverage(null);
    assert.ok(el('understanding').hidden);
    const run = { audit: {}, missions: [] },
      capture = watch(run);
    capture(
      scan('<button>&lt;b&gt;New tool&lt;/b&gt;</button>'),
      0,
      { action: 'X', place: 'port', step: 750 },
      {},
      { gold: 5 },
    );
    capture.finish();
    w.showCoverage(
      summarize(
        [{ mode: 'baseline', task: 'example', audit: run.audit }],
        { compatibility: { sources: { 'js/craft-view.js': '2' } } },
        { compatibility: { sources: { 'js/craft-view.js': '1' } } },
      ),
    );
    assert.match(el('sourceDiff').textContent, /craft-view/);
    assert.match(el('milestones').textContent, /750/);
    assert.match(el('coverageWarnings').textContent, /25%/);
    assert.equal(el('unknownActions').querySelector('b'), null);
    assert.match(el('unknownActions').textContent, /New tool/);
  } finally {
    w.close();
  }
});
