// Fixed cohort recipe. Never trains on evaluation seeds within this experiment.
const { spawnSync } = require('node:child_process');
const { options } = require('../aiplay');
const { profiles } = require('./player');
const [who = 'all', budget = '150', offset = '1000'] = process.argv.slice(2);
const personas = who === 'all' ? Object.keys(profiles) : [who];
for (const persona of personas) {
  const start = ['merchant', 'crafter', 'explorer', 'farmer', 'exploiter'].includes(persona)
    ? 'world'
    : 'new';
  const { steps, seed } = options({ steps: budget, persona, seed: offset });
  for (const [mode, count, first] of [
    ['train', 8, 0],
    ['evolve', 16, 100],
    ['baseline', 5, 200],
    ['veteran', 5, 200],
    ['champion', 5, 200],
  ]) {
    const args = [
      require.resolve('../aiplay'),
      '--persona',
      persona,
      '--steps',
      String(steps),
      '--start',
      start,
      '--runs',
      String(count),
      '--mode',
      mode,
      '--seed',
      String((seed + first) >>> 0),
    ];
    const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
    if (result.status !== 0) process.exit(result.status || 1);
  }
}
