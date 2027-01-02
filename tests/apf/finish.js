const path = require('node:path');
const exec = require('node:util').promisify(require('node:child_process').execFile);
const suites = {
  109: ['fight-xp'],
  110: ['fight-xp'],
  111: ['mine-loop'],
  112: ['passed-heroes', 'chapter2', 'fatal-choices'],
  113: ['after-defeat'],
  114: ['worth'],
  115: ['worth'],
};
async function runSuite(name) {
  const args = ['--test', '--test-reporter=tap'];
  // The full random walk suite belongs in npm test. Here verify the specific H2 ending.
  if (name === 'chapter2') args.push('--test-name-pattern=Cold Heart');
  args.push(path.join(__dirname, '..', name + '.test.js'));
  const { stdout } = await exec(process.execPath, args, { timeout: 180000, maxBuffer: 2 ** 20 });
  if (!/^# pass [1-9]/m.test(stdout)) throw Error('Geen uitgevoerde test voor ' + name);
}
async function regressions(run = runSuite, progress = () => {}) {
  const files = {};
  for (const name of new Set(Object.values(suites).flat())) {
    try {
      progress(name);
      await run(name);
      files[name] = { ok: true };
    } catch (e) {
      files[name] = { ok: false, error: String(e.stdout || e.stderr || e.message).slice(-2000) };
    }
  }
  return Object.entries(suites).map(([issue, names]) => ({
    issue,
    tests: names,
    ok: names.every((n) => files[n].ok),
    errors: names.filter((n) => !files[n].ok).map((n) => files[n].error),
  }));
}
async function finish(id, status, save) {
  const { rows, checks } = require('./health').data(id);
  const { select } = require('./review');
  status.farmTests = [];
  for (const c of select(rows, checks)) {
    try {
      status.phase = 'Farmcontrole · ' + c.task;
      save();
      const report = await require('./repeat').main(id, c.task, c.index, 5);
      status.farmTests.push({
        task: c.task,
        index: c.index,
        grade: report.grade,
        rounds: report.rounds.length,
      });
    } catch (e) {
      status.errors.push('Farmcontrole ' + c.task + ' · ' + e.message);
    }
    save();
  }
  status.regressions = await regressions(runSuite, (name) => {
    status.phase = 'Regressiecontrole · ' + name;
    save();
  });
  for (const r of status.regressions) if (!r.ok) status.errors.push('Regressietest mislukt voor #' + r.issue);
}
module.exports = { finish, regressions };
