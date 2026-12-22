// The AI playtest harness itself, with a fake player (random taps), so it works without an API key.
const test = require('node:test'), assert = require('node:assert');
const os = require('os'), path = require('path'), fs = require('fs');

test('the AI playtest harness plays the real game and writes a report', async () => {
  const ai = require('./aiplay');
  Object.assign(ai.opts, { fake: true, steps: 40, start: 'new', persona: 'newcomer', out: fs.mkdtempSync(path.join(os.tmpdir(), 'aiplay-')) });
  const run = await ai.play();
  assert.ok(run.log.length >= 20, 'it got past the first screens');
  assert.deepEqual(run.notes.filter(n => n.type === 'bug'), [], 'no errors on the way');
  const { file, md } = await ai.report(run);
  assert.ok(fs.existsSync(file)); assert.match(md, /# AI-playtest · The newcomer/); assert.match(md, /## Verloop/);
});

test('it can start in the Rimewild, and sees the map and the choices as text', async () => {
  const ai = require('./aiplay');
  Object.assign(ai.opts, { fake: true, steps: 30, start: 'world', persona: 'explorer', out: fs.mkdtempSync(path.join(os.tmpdir(), 'aiplay-')) });
  const run = await ai.play();
  assert.ok(run.S.world, 'in the Rimewild');
  assert.deepEqual(run.notes.filter(n => n.type === 'bug'), []);
});
