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
async function reproduce(id, limit = 5) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) throw Error('Limiet 1–1000');
  const { data, trace } = require('./health');
  const results = [];
  for (const row of candidates(data(id).rows).slice(0, limit)) {
    try {
      const r = JSON.parse(z.gunzipSync(fs.readFileSync(trace(id, row.task))));
      if (r.metrics.build !== require('./metrics').build || r.metrics.policy !== require('./metrics').policy)
        throw Error('Andere game- of spelerversie');
      if (!r.log.length || r.log.some((x) => !x.after)) throw Error('Onvolledige trace');
      const check = await play({ ...r.options, out: null, steps: r.log.length }, r);
      if (check.stop !== r.stop || check.log.length !== r.log.length) throw Error('Afwijkend einde');
      results.push({
        task: row.task,
        verified: true,
        steps: r.log.length,
        result: 'Schermen en checkpoints bevestigd',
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
module.exports = { candidates, reproduce };
