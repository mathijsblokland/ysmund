// Only the tests your change touches: npm run snel            (found from what you changed since develop)
//                                    npm run snel -- gear    (also every test file with "gear" in its name)
// Touched: a test file you changed, or one that is named after a changed file or mentions it (data/trade.js: trade.test.js).
// A change in the engine, the rules or the texts can touch anything, so there you name the tests yourself.
// Everything: npm run alles. That is for a release or a big change (README, "Testing").
import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const WIDE = ['engine', 'scenes', 'story', 'rules', 'lang-en', 'version', 'news', 'index', 'game'];   // used everywhere: no use to search for these
const git = (...a) => { try { return execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean); } catch { return []; } };
const all = readdirSync('tests').filter(f => f.endsWith('.test.js'));
const names = process.argv.slice(2);
for (const n of names) if (!all.some(f => f.includes(n))) { console.error(`No test file with "${n}" in its name.`); process.exit(1); }

const base = git('merge-base', 'HEAD', 'origin/develop')[0] || 'HEAD';
const changed = [...git('diff', '--name-only', base), ...git('ls-files', '--others', '--exclude-standard')];
const source = changed.filter(f => /^(js|data|tests|tools|supabase|dashboard)\/.*\.m?js$/.test(f) && !f.endsWith('.test.js')).map(f => basename(f).replace(/\.m?js$/, ''));
const parts = source.filter(b => !WIDE.includes(b));
const pick = all.filter(f => changed.includes('tests/' + f) || names.some(n => f.includes(n)) ||
  parts.some(b => f.startsWith(b) || new RegExp(`(^|[^\\w-])${b}\\.m?js`).test(readFileSync('tests/' + f, 'utf8'))));

const start = Date.now();
const run = (cmd, args) => { if (spawnSync(cmd, args, { stdio: 'inherit' }).status) { console.error('\nNot right yet: see above.'); process.exit(1); } };
run('npm', ['run', '--silent', 'check']);
if (changed.some(f => f.startsWith('data/story/'))) run('npm', ['run', '--silent', 'verhaalcontrole']);
if (changed.some(f => f.startsWith('data/crafts/') || ['data/crafting.js', 'js/crafts.js'].includes(f))) run('npm', ['run', '--silent', 'receptcontrole']);
if (pick.length) {
  console.log('Tests: ' + pick.map(f => f.replace('.test.js', '')).join(', '));
  run(process.execPath, ['--test', '--test-reporter=dot', ...pick.map(f => 'tests/' + f)]);
} else console.log('No test belongs to this change by name.');
const wide = source.filter(b => WIDE.includes(b));
if (wide.length && !names.length) console.log(`You changed ${wide.join(', ')}: name the tests that go with it, for example npm run snel -- gear`);
console.log(`\nQuick check done in ${Math.round((Date.now() - start) / 1000)} seconds.`);
