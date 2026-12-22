// AI playtest: an AI plays the real game (the same fake browser as the tests) and writes down what it runs into.
//
//   ANTHROPIC_API_KEY=... node tests/aiplay.js --persona newcomer --steps 120
//   node tests/aiplay.js --persona explorer --start world        (start in the Rimewild, after chapter 1)
//   node tests/aiplay.js --fake --steps 60                        (no AI: random taps, to try the harness)
//
// Options: --persona <newcomer|strategist|explorer|hasty|"your own description">  --steps <n>  --start <new|world>
//          --model <model id> (default claude-sonnet-5-5, or AI_MODEL)  --out <folder> (default playtests/ai)  --fake
// Each turn the AI sees the screen as text: the top bar, what the screen says and a numbered list of everything
// it can tap. It answers with one number, a thought, and notes (bug, confusing, typo, balance, boring, nice).
// At the end it writes a report in Dutch for the developer. The report and the full log go to --out.
const fs = require('fs'), path = require('path');
const { game } = require('./game');
const PERSONAS = require('./personas');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const opts = {
  persona: arg('persona', 'newcomer'), steps: +arg('steps', 120), start: arg('start', 'new'),
  model: arg('model', process.env.AI_MODEL || 'claude-sonnet-5-5'), out: arg('out', path.join(__dirname, '..', 'playtests', 'ai')),
  fake: !!arg('fake', false) || !process.env.ANTHROPIC_API_KEY
};

// ---------- the screen as text ----------
const clean = t => (t || '').replace(/\s+/g, ' ').trim();
// Text of an element with a space between its parts ("2 Persuasion Chat…", not "2PersuasionChat…").
function textOf(el) {
  const out = []; const walk = n => { if (n.nodeType === 3) { if (n.nodeValue.trim()) out.push(n.nodeValue.trim()); return; }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|svg)$/i.test(n.nodeName)) return; n.childNodes.forEach(walk); };
  walk(el);
  // A drop cap is its own element: "T" + "he ship…" reads as "The ship…".
  return clean(out.reduce((a, t) => a + (/(^|\s)[A-Z]$/.test(a) && /^[a-z]/.test(t) ? '' : ' ') + t, ''));
}
function tappables(g) {
  const els = g.all('#app button:not([disabled]), #app [data-sel], #app [data-shop], #app [data-c], #app [data-f], #app .pickcard')
    .filter((e, i, a) => a.indexOf(e) === i && !a.some(o => o !== e && o.contains(e)));
  return els.map(e => ({ el: e, label: clean(e.getAttribute('aria-label') || textOf(e)).slice(0, 110) || '(' + (e.id || e.className || e.tagName) + ')' }));
}
function describe(g) {
  const S = g.S, nav = g.all('#app nav button, #app .nav button').map(b => b);
  const hud = !S || !S.name ? '' : `${S.name}, level ${S.level} ${S.cls || ''} · health ${S.hp} · ${S.gold} crowns · ` +
    (S.world ? `day ${(S.time || {}).day}, ${['morning', 'afternoon', 'evening', 'night'][(S.time || {}).phase || 0]}` : `day ${S.day || 1}`) +
    (Object.keys(S.conditions || {}).length ? ' · ' + Object.keys(S.conditions).join(', ') : '');
  const app = g.q('#app').cloneNode(true);
  app.querySelectorAll('.hud, nav, .nav').forEach(e => e.remove());
  let body = textOf(app);
  if (body.length > 2400) body = body.slice(0, 2400) + ' …';
  const taps = tappables(g).map(t => Object.assign(t, { label: (nav.includes(t.el) ? 'Menu: ' : '') + t.label }));
  return { hud, body, taps, key: (S && S.scene) + '|' + body.slice(0, 120) };
}

// ---------- the AI ----------
async function ask(system, messages, maxTokens = 600) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: opts.model, max_tokens: maxTokens, system, messages })
  });
  if (!res.ok) throw new Error(`AI answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  return (j.content || []).map(c => c.text || '').join('');
}
const fakeTurn = screen => ({ pick: 1 + Math.floor(Math.random() * screen.taps.length), thought: '(random tap)', notes: [] });
function parseTurn(text, n) {
  const m = text.match(/\{[\s\S]*\}/);
  try { const j = JSON.parse(m ? m[0] : text); return { pick: Math.max(1, Math.min(n, +j.pick || 1)), thought: String(j.thought || ''), notes: Array.isArray(j.notes) ? j.notes : [] }; }
  catch (e) { const k = +(text.match(/\d+/) || [1])[0]; return { pick: Math.max(1, Math.min(n, k)), thought: text.slice(0, 200), notes: [] }; }
}

// ---------- one playthrough ----------
async function play() {
  const persona = PERSONAS[opts.persona] || { name: 'Custom player', who: String(opts.persona) };
  const system = `You are playtesting "Ysmund: The Dark Beacon", a story-driven fantasy game for phones, played by tapping. ${persona.who}
Every turn you get the screen as text and a numbered list of what you can tap. Play the way this player would.
Answer with JSON only: {"pick": <number>, "thought": "<one short sentence: what you want and why>", "notes": [{"type": "bug|confusing|typo|balance|boring|nice", "text": "<what and where, short>"}]}.
Notes are optional: only write one when you really notice something. Do not repeat notes you already made.`;
  const g = game();
  g.w.Math.random = Math.random;
  if (opts.start === 'world') {
    g.start({ name: 'Ylva' });
    g.at('chapter_end', S => { S.flags.outcome = 'The True Light'; });
    const tw = g.q('#toworld'); if (tw) tw.click(); g.settle();
  } else g.q('[data-new]').click();

  const log = [], notes = [], seen = {};
  let history = [], lastKey = '', same = 0;
  for (let step = 1; step <= opts.steps; step++) {
    const sc = describe(g);
    if (!sc.taps.length) { notes.push({ step, type: 'bug', text: `Nothing to tap on this screen: "${sc.body.slice(0, 120)}"` }); break; }
    same = sc.key === lastKey ? same + 1 : 0; lastKey = sc.key;
    if (same === 6) notes.push({ step, type: 'confusing', text: `Stuck on the same screen for 6 taps: "${sc.body.slice(0, 100)}"` });
    if (same > 12) break;
    const screenText = `TOP BAR: ${sc.hud}\nSCREEN: ${sc.body}\nYOU CAN TAP:\n${sc.taps.map((t, i) => `${i + 1}. ${t.label}`).join('\n')}`;
    let turn;
    if (opts.fake) turn = fakeTurn(sc);
    else {
      const msgs = [{ role: 'user', content: (history.length ? 'Your last turns:\n' + history.slice(-6).join('\n') + '\n\n' : '') + screenText }];
      try { turn = parseTurn(await ask(system, msgs), sc.taps.length); }
      catch (e) { console.error(String(e.message)); break; }
    }
    const tap = sc.taps[turn.pick - 1];
    log.push({ step, scene: g.S && g.S.scene, screen: sc.body.slice(0, 300), tapped: tap.label, thought: turn.thought });
    turn.notes.forEach(n => { const k = (n.type || '') + (n.text || '').slice(0, 60); if (!seen[k] && n.text) { seen[k] = 1; notes.push({ step, scene: g.S && g.S.scene, type: n.type || 'note', text: n.text }); } });
    history.push(`step ${step}: tapped "${tap.label}" (${turn.thought})`);
    const before = g.errors.length;
    try { tap.el.click(); } catch (e) { notes.push({ step, type: 'bug', text: `Tapping "${tap.label}" threw: ${e.message}` }); }
    g.errors.slice(before).forEach(e => notes.push({ step, scene: g.S && g.S.scene, type: 'bug', text: 'Console error: ' + e }));
    if (step % 25 === 0) process.stdout.write(`  step ${step}/${opts.steps}\n`);
  }
  return { persona, log, notes, S: g.S };
}

// ---------- the report ----------
async function report(run) {
  const { persona, log, notes, S } = run;
  const facts = S ? `Hero: ${S.name}, level ${S.level}, ${S.hp} health, ${S.gold} crowns, scene ${S.scene}${S.world ? ', in the Rimewild, day ' + (S.time || {}).day : ', chapter 1, day ' + S.day}.` : '';
  let summary = '';
  if (!opts.fake && notes.length + log.length) {
    const text = `You just playtested the game as: ${persona.who}\n${facts}\nWhat you did (step: tapped, why):\n${log.map(l => `${l.step}: ${l.tapped} (${l.thought})`).join('\n').slice(-9000)}\n\nYour notes:\n${notes.map(n => `[${n.type}] ${n.text}`).join('\n')}\n\nWrite a short report IN DUTCH for the developer, in markdown: "## Samenvatting" (3–5 sentences: how it felt to play), "## Belangrijkste punten" (the 3–7 things that matter most, most important first, each with where it happened), "## Wat goed werkte". Plain language, no filler.`;
    try { summary = await ask('You are a careful playtester writing for the developer of a small indie game.', [{ role: 'user', content: text }], 1500); }
    catch (e) { summary = `(Geen samenvatting: ${e.message})`; }
  }
  const by = t => notes.filter(n => n.type === t);
  const date = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const md = `# AI-playtest · ${persona.name} · ${date}\n\n${facts}\nStappen: ${log.length}${opts.fake ? ' · (nep-speler: willekeurige tikken)' : ' · model ' + opts.model}\n\n${summary}\n\n## Alle notities\n\n` +
    ['bug', 'confusing', 'typo', 'balance', 'boring', 'nice', 'note'].map(t => by(t).length ? `### ${t} (${by(t).length})\n\n${by(t).map(n => `- stap ${n.step}${n.scene ? ' · ' + n.scene : ''}: ${n.text}`).join('\n')}\n` : '').join('\n') +
    `\n## Verloop\n\n${log.map(l => `${l.step}. **${l.tapped}**${l.thought && !opts.fake ? ' — ' + l.thought : ''} _(${l.scene})_`).join('\n')}\n`;
  fs.mkdirSync(opts.out, { recursive: true });
  const file = path.join(opts.out, `${date}-${String(opts.persona).replace(/[^a-z0-9]+/gi, '-').slice(0, 30)}.md`);
  fs.writeFileSync(file, md);
  return { file, md };
}

if (require.main === module) {
  (async () => {
    if (opts.fake && !arg('fake', false)) console.log('No ANTHROPIC_API_KEY: playing with random taps instead of an AI.');
    console.log(`AI playtest: ${opts.persona}, ${opts.steps} steps, start ${opts.start}${opts.fake ? '' : ', model ' + opts.model}`);
    const run = await play();
    const { file } = await report(run);
    const bugs = run.notes.filter(n => n.type === 'bug').length;
    console.log(`${run.log.length} steps, ${run.notes.length} notes (${bugs} bugs). Report: ${path.relative(process.cwd(), file)}`);
  })().catch(e => { console.error(e); process.exit(1); });
}
module.exports = { play, report, describe, tappables, opts };
