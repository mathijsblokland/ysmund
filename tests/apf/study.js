// Fixed creation choices, ordinary UI, independent of stored training profiles.
const fs = require('node:fs'),
  path = require('node:path');
const { play, base } = require('../aiplay');
const { summary, report } = require('./report');
const classes = ['Fighter', 'Rogue', 'Mage', 'Ranger', 'Alchemist'];
async function study(seed = 68000, pairs = 5, steps = 750) {
  if (
    ![seed, pairs, steps].every(Number.isInteger) ||
    pairs < 1 ||
    pairs > 500 ||
    seed < 0 ||
    seed + pairs > 2 ** 32 ||
    steps < 20 ||
    steps > 10000
  )
    throw Error('Gebruik seed, 1–500 paren en 20–10000 stappen');
  fs.mkdirSync(base, { recursive: true });
  const results = [];
  for (let i = 0; i < pairs; i++) {
    const group = [];
    for (const buildClass of classes) {
      const r = await play(
        { seed: seed + i, steps, persona: 'newcomer', start: 'chapter1', study: buildClass },
        null,
        { buildClass },
      );
      const h = r.journey.hero;
      const points = r.log
        .filter((x) => x.step <= r.research.milestones.Held && /^Raise /.test(x.action))
        .map((x) => x.action);
      if (
        points.join() !== 'Raise Lore,Raise Persuasion,Raise Stealth' ||
        !h ||
        h.race !== 'human' ||
        h.origin !== 'sailor' ||
        h.cls !== buildClass.toLowerCase() ||
        ['onderbroken', 'fout'].includes(r.stop)
      )
        throw Error('Ongeldige proef ' + buildClass + ' ' + JSON.stringify(h));
      const file = path.join(base, r.id);
      fs.writeFileSync(file + '.md', report(r));
      fs.writeFileSync(file + '.tmp', JSON.stringify(r));
      fs.renameSync(file + '.tmp', file + '.json');
      group.push(summary(r));
    }
    results.push(...group);
  }
  return classes.map((cls) => {
    const rows = results.filter((x) => x.journey.hero.cls === cls.toLowerCase());
    return {
      cls,
      seeds: rows.length,
      beacon: rows.filter((x) => x.research.milestones.Beacon).length,
      through: rows.filter((x) => x.journey.end && !x.journey.terminal).length,
      limit: rows.filter((x) => x.stop === 'limiet').length,
    };
  });
}
if (require.main === module)
  study(...process.argv.slice(2).map(Number))
    .then(console.table)
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    });
module.exports = { study };
