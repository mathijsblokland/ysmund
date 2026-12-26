// Batch verification, only reads traces. Replay choices, never re-run training.
const fs = require('node:fs'),
  z = require('node:zlib');
const { play } = require('../aiplay');

function candidates(rows) {
  const priority = (row) =>
    row.notes.some((x) => x.type === 'fout')
      ? 4
      : row.audit?.bestCycle
        ? 3
        : row.notes.some((n) => n.type === 'farm')
          ? 2
          : 1;
  return rows
    .filter((r) => r.notes.length)
    .sort(
      (a, b) =>
        priority(b) - priority(a) || (b.audit?.bestCycle?.gold || 0) - (a.audit?.bestCycle?.gold || 0),
    );
}
function targeted(rows, limit) {
  const ordered = candidates(rows),
    chosen = new Set();
  const pick = (fn) => {
    const row = ordered.find((r) => !chosen.has(r) && r.notes.some(fn));
    if (row) chosen.add(row);
  };
  pick((n) => n.type === 'fout' || n.type === 'uitvoering');
  for (const field of ['xp', 'gold'])
    pick((n) => n.type === 'farm' && (n.balance?.[field]?.gained > 0 || n[field] > 0));
  return [...new Set([...chosen, ...ordered])].slice(0, limit);
}
async function reproduce(id, limit = 5) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) throw Error('Limiet 1–1000');
  const { data, trace } = require('./health');
  const results = [];
  for (const row of targeted(data(id).rows, limit)) {
    try {
      const r = JSON.parse(z.gunzipSync(fs.readFileSync(trace(id, row.task))));
      if (r.metrics.build !== require('./metrics').build || r.metrics.policy !== require('./metrics').policy)
        throw Error('Andere game- of spelerversie');
      if (!r.log.length || r.log.some((x) => !x.after)) throw Error('Onvolledige trace');
      const check = await play({ ...r.options, out: null, steps: r.log.length }, r);
      if (check.stop !== r.stop || check.log.length !== r.log.length) throw Error('Afwijkend einde');
      const farms = r.notes.filter((n) => n.type === 'farm');
      const matched = farms.filter((n) =>
        check.notes.some(
          (x) =>
            x.type === 'farm' &&
            x.step === n.step &&
            x.text === n.text &&
            JSON.stringify(x.balance) === JSON.stringify(n.balance),
        ),
      );
      results.push({
        task: row.task,
        farms: farms.length,
        matched: matched.length,
        verified: true,
        steps: r.log.length,
        result:
          'Schermen en checkpoints bevestigd' +
          (farms.length ? ' · farmvensters ' + matched.length + '/' + farms.length : ''),
      });
    } catch (e) {
      results.push({ task: row.task, result: e.message });
      process.exitCode = 1;
    }
  }
  return results;
}
if (require.main === module)
  reproduce(process.argv[2], Number(process.argv[3] || 5))
    .then(console.table)
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    });
module.exports = { candidates, reproduce, targeted };
