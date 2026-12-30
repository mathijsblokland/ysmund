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
  const driver = await open({ ...r.options, browser: false });
  const rounds = [];
  try {
    let s = await driver.read();
    if (hash(s) !== r.initial) throw Error('Afwijkende start');
    const click = async (e, original) => {
      const a = s.actions[e.i];
      if (!a || [s.place, a.ref ?? e.i, a.label].join('|') !== e.actionId) return false;
      const before = driver.snapshot;
      await driver.click(e.i);
      s = await driver.read();
      if (driver.errors.length) throw Error(driver.errors[0]);
      if (original && hash(s) !== e.after) throw Error('Afwijkend scherm bij stap ' + e.step);
      return change(before, driver.snapshot);
    };
    for (const e of r.log.slice(0, n.step))
      if (!(await click(e, true))) throw Error('Afwijkende keuze bij stap ' + e.step);
    const loop = r.log.slice(n.from, n.step);
    for (let i = 0; i < count; i++) {
      const events = [];
      for (const e of loop) {
        const flow = await click(e, false);
        if (!flow) return { grade: 'Route wijkt af', at: e.step, rounds };
        events.push({ step: e.step, action: e.action, flow });
      }
      rounds.push(windowReport(events));
    }
    return { grade: verdict(rounds), rounds };
  } finally {
    await driver.close();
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
