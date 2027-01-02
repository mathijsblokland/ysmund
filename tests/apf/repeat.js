const fs = require('node:fs'),
  path = require('node:path');
const { open } = require('./driver');
const { change, windowReport } = require('./farms');
const { build } = require('./metrics');
const hash = (s) =>
  require('node:crypto').createHash('sha256').update(JSON.stringify(s)).digest('hex').slice(0, 24);
function verdict(rounds) {
  if (rounds.length < 5) return 'Onvolledig';
  if (rounds.some((r) => r.progress.length)) return 'Voortgang gewijzigd';
  const gains = Object.keys(rounds[0].net).filter((k) => k !== 'hp' && rounds.every((r) => r.net[k] > 0));
  if (!gains.length) return 'Geen consistente winst';
  if (rounds.some((r) => r.phases !== 0 || r.wealth === null || r.wealth < 0 || Object.keys(r.spent).length))
    return 'Herhaalbaar met kosten of onzekerheid';
  return 'Herhaalbaar zonder gemeten kosten';
}
async function repeat(r, n, count = 5) {
  if (r.metrics.build !== build || r.options.browser) throw Error('Zelfde DOM-gamebuild vereist');
  if (!Number.isInteger(count) || count < 5 || count > 10) throw Error('Kies 5–10 rondes');
  if (!Number.isInteger(n.from) || n.from < 0 || n.step <= n.from || n.step > r.log.length)
    throw Error('Geen geldig venster');
  let driver;
  const rounds = [];
  let phase = 'Aanloop',
    round = 0,
    at = 0,
    checkpoint;
  const fail = (reason, expected, actual, extra = {}) => ({
    grade: 'Route wijkt af',
    at,
    rounds,
    checkpoint,
    deviation: { phase, round, reason, expected, actual, ...extra },
  });
  const digest = (state) =>
    hash(
      JSON.stringify(state, (key, value) =>
        ['played', 'sessionStart', 'savedAt', 'saved', 'uid', 'lastAt'].includes(key) ? undefined : value,
      ),
    );
  try {
    let s, fallback;
    const start = r.farmStarts?.[n.from];
    const saved = start ? start.state : r.checkpoints?.find((c) => c.step === n.from)?.state;
    if (start?.state?.cls) {
      try {
        driver = await open(r.options, start);
        s = await driver.read();
        if (
          driver.errors.length ||
          hash(s) !== (n.from ? r.log[n.from - 1].after : r.initial) ||
          digest(await driver.checkpoint()) !== digest(saved)
        )
          throw Error('Dagboek herstelt scherm of spelstatus niet exact');
      } catch (e) {
        fallback = e.message;
        await driver?.close();
        driver = null;
      }
    }
    const restored = !!driver;
    if (!restored) {
      driver = await open(r.options);
      s = await driver.read();
      if (hash(s) !== r.initial) return fail('Startscherm', r.initial, hash(s));
    }
    const click = async (e, original) => {
      at = e.step;
      const ids = s.actions.map((a, i) => [s.place, a.ref ?? i, a.label].join('|'));
      let i = e.i;
      if (ids[i] !== e.actionId) {
        const match = ids.indexOf(e.actionId);
        // Only tolerate a moved, uniquely identified control during an extra pass.
        if (original || ids.length !== e.choices || match < 0 || match !== ids.lastIndexOf(e.actionId)) {
          const reason =
            s.place !== e.place
              ? 'Andere scène'
              : ids.length !== e.choices
                ? 'Ander keuzemenu'
                : match < 0
                  ? 'Keuze ontbreekt of is gewijzigd'
                  : match !== ids.lastIndexOf(e.actionId)
                    ? 'Dubbelzinnige keuze'
                    : 'Andere positie';
          return fail(reason, e.actionId, ids[i] ?? s.place, {
            index: i,
            expectedCount: e.choices,
            actualCount: ids.length,
            available: ids.slice(0, 15),
            screen: s.body.slice(0, 240),
          });
        }
        i = match;
      }
      const before = driver.snapshot;
      await driver.click(i);
      s = await driver.read();
      if (driver.errors.length) throw Error(driver.errors[0]);
      if (original && hash(s) !== e.after)
        return fail('Scherm na keuze', e.after, hash(s), {
          action: e.actionId,
          screen: s.body.slice(0, 240),
        });
      return { step: e.step, action: e.action, flow: change(before, driver.snapshot) };
    };
    // Rehydrate the live DOM, event handlers and both RNG streams via the recorded prefix.
    // Loading a journal alone loses transient card and dialogue state.
    if (!restored)
      for (const e of r.log.slice(0, n.from)) {
        const result = await click(e, true);
        if (result.deviation) return result;
      }
    phase = 'Controlepunt';
    const state = await driver.checkpoint();
    at = n.from;
    checkpoint = { restored, fallback, step: n.from, digest: digest(state), recorded: saved !== undefined };
    if (saved !== undefined && digest(saved) !== checkpoint.digest)
      return fail('Spelstatus', digest(saved), checkpoint.digest);
    if (start && !restored) {
      const current = JSON.parse(driver.serialize());
      for (const key of ['draws', 'fate']) {
        if (start[key] !== current[key]) return fail('Randomreeks ' + key, start[key], current[key]);
      }
    }
    const loop = r.log.slice(n.from, n.step);
    // Verify the original pass, then test consecutive returns without refunding costs.
    for (round = 0; round <= count; round++) {
      phase = round ? 'Herhaling' : 'Origineel';
      const events = [];
      for (const e of loop) {
        const result = await click(e, !round);
        if (result.deviation) return { ...result, partial: events.length ? windowReport(events) : null };
        events.push(result);
      }
      if (round) rounds.push(windowReport(events));
    }
    return { grade: verdict(rounds), rounds, checkpoint };
  } finally {
    await driver?.close();
  }
}
async function main(id, task, index, count) {
  const { trace, location } = require('./health');
  const r = JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(trace(id, task))));
  const n = r.notes.filter((n) => n.type === 'farm')[Number(index)];
  if (!n) throw Error('Onbekende melding');
  const report = await repeat(r, n, Number(count || 5));
  const file = path.join(location(id), 'farm-' + task + '-' + Number(index) + '.json');
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ task, index: Number(index), ...report }));
  fs.renameSync(tmp, file);
  console.log(report.grade, report.rounds.length);
  return report;
}
if (require.main === module)
  main(...process.argv.slice(2)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
module.exports = { repeat, verdict, main };
