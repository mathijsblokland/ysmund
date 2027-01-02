// Goedgekeurde illustraties van artwork/inbox naar een pull request naar develop.
//
//   node artwork/beelden-naar-pr.mjs              alles: omzetten, koppelen, branch, commit, push, PR
//   node artwork/beelden-naar-pr.mjs --proef      alleen omzetten naar artwork/inbox/proef/ om te bekijken
//   node artwork/beelden-naar-pr.mjs --zonder-git omzetten en koppelen in de huidige map, zonder git
//
// Nodig: Node.js, git en `npm install` in de projectmap (voor sharp). Voor de PR zelf: GitHub CLI (`gh auth login`).
// Zonder gh pusht het script de branch en toont het de link om de PR te openen.
// Gelukte beelden gaan nooit verloren: een beeld dat niet kan wordt overgeslagen, en falen er tests, dan komt er
// toch een PR, als concept, met de namen van de tests erin.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, renameSync, existsSync, statSync, mkdtempSync, symlinkSync, rmdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

import { createHash } from 'node:crypto';

const PROJECT = join(dirname(fileURLToPath(import.meta.url)), '..');
let ROOT = PROJECT;
const at = (...p) => join(ROOT, ...p);
const INBOX = join(PROJECT, 'artwork', 'inbox');
const args = new Set(process.argv.slice(2));
const PROEF = args.has('--proef');
const NO_GIT = args.has('--zonder-git') || PROEF;
const BASE = 'develop';
const DONE = 'In de game';
const MAX = { '16:9': [1920, 1080], '3:4': [1200, 1600], '1:1': [1024, 1024], '4:3': [1600, 1200], '9:16': [1080, 1920] };

const WHERE = { Vijand: 'gevechten met deze vijand', Voorwerp: 'Hero → Pack', Grondstof: 'Hero → Pack', Volk: 'held maken, Hero', Klasse: 'held maken, Skills', Achtergrond: 'held maken', Speelkaart: 'Fate Deck', Titelbeeld: 'titelscherm', Intro: 'het intro na een nieuwe journal', Wereldkaart: 'Map' };
const say = (...a) => console.log(...a);

const fail = (msg) => { console.error('\n✗ ' + msg); process.exit(1); };
// De tijdelijke werkmap wordt ook bij onverwachte fouten opgeruimd.
process.on('uncaughtException', (e) => fail(String(e.stderr || e.message || e).trim()));
const run = (cmd, a, opts = {}) => execFileSync(cmd, a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();
const has = (cmd) => { try { run(cmd, ['--version']); return true; } catch { return false; } };
const kb = (n) => (n < 1024 * 1024 ? (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB' : (n / 1048576).toFixed(1) + ' MB');

// ---------- 1. wat ligt er klaar ----------
mkdirSync(INBOX, { recursive: true });
const pngs = readdirSync(INBOX).filter((f) => /\.png$/i.test(f) && statSync(join(INBOX, f)).isFile());
if (!pngs.length) {
  say('Geen PNG-bestanden in artwork/inbox/. Zet daar de goedgekeurde originelen met de naam uit de productielijst, bijvoorbeeld scene_greyhold.png.');
  process.exit(0);
}

let sharp;
try { sharp = (await import('sharp')).default; } catch { fail('sharp ontbreekt. Draai eenmalig `npm install` in de projectmap.'); }

// ---------- 2. git voorbereiden: nieuwe branch vanaf de nieuwste develop ----------
let branch, gh = false, committed = false;
if (!NO_GIT) {
  if (!has('git')) fail('git is niet gevonden.');
  say('Nieuwste ' + BASE + ' ophalen…');
  run('git', ['fetch', 'origin', BASE]);
  const ids = pngs.map((f) => basename(f, '.png').toLowerCase());
  const stamp = new Date().toISOString().replace(/\D/g, '');
  branch = 'art/' + ids[0].replace(/_/g, '-') + (ids.length > 1 ? '-en-' + (ids.length - 1) + '-meer' : '') + '-' + stamp;
  // Houd de actieve checkout, index en playtestbestanden volledig buiten de beeldbewerking.
  const baseCommit = run('git', ['rev-parse', 'FETCH_HEAD']);
  const temp = mkdtempSync(join(tmpdir(), 'ysmund-beelden-'));
  const checkout = join(temp, 'project');
  const git = (...args) => run('git', args, { cwd: PROJECT });
  let added = false;
  process.once('exit', () => {
    try {
      if (added) {
        git('worktree', 'remove', '--force', checkout);
        if (!committed && git('rev-parse', branch) === baseCommit) git('branch', '-D', branch);
      }
      rmdirSync(temp);
    } catch (e) {
      console.error('Controleer tijdelijke werkmap ' + temp + ': ' + (e.stderr || e.message));
    }
  });
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(signal === 'SIGINT' ? 130 : 143));
  git('worktree', 'add', '-b', branch, checkout, baseCommit);
  added = true;
  ROOT = checkout;
  if (existsSync(join(PROJECT, 'node_modules'))) {
    symlinkSync(join(PROJECT, 'node_modules'), at('node_modules'), 'junction');
  }
  gh = has('gh');
}

// ---------- 3. productielijst lezen ----------
const { loadSources, isEvent, isFull } = await import(pathToFileURL(at('artwork', 'sources.mjs')).href);
let sources;
try { sources = loadSources(); } catch (error) { fail(error.message); }
const { rows, save } = sources;
const list = Object.fromEntries(rows.map(row => [row.f.slice(0, -4), row]));

// ---------- 4. omzetten ----------
const outDir = PROEF ? join(INBOX, 'proef') : at('images');
mkdirSync(outDir, { recursive: true });
const done = [], skipped = [];
const ICONS = [['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]];
for (const f of pngs) try {
  const id = basename(f, '.png').toLowerCase();
  const row = list[id];
  if (!row) { skipped.push([f, 'staat niet in de productielijst']); continue; }
  const src = join(INBOX, f);
  const meta = await sharp(src).metadata();
  const [a, b] = row.ratio.split(':').map(Number);
  const off = Math.abs(meta.width / meta.height - a / b) / (a / b);
  if (off > 0.02) { skipped.push([f, `is ${meta.width} × ${meta.height}, de lijst vraagt ${row.ratio}. ${isFull(f.toLowerCase()) ? 'Snijd het bij of laat het opnieuw maken, niet uitrekken.' : 'Voeg transparante ruimte toe, niet uitrekken.'}`]); continue; }
  const warn = [];
  if (isFull(f.toLowerCase())) {
    // Een eventbeeld vult de kaart en een plaatsbeeld de cirkel: doorzichtige randen of een marge worden daar gaten.
    if (meta.hasAlpha) {
      const alpha = await sharp(src).extractChannel('alpha').raw().toBuffer();
      let open = 0; for (const v of alpha) if (v < 250) open++;
      if (open > alpha.length * 0.001) { skipped.push([f, (isEvent(f.toLowerCase()) ? 'een eventbeeld' : 'een plaatsbeeld') + ' moet het hele vlak vullen, zonder transparantie of lege rand']); continue; }
    }
  } else if (!meta.hasAlpha) warn.push('geen transparantie');
  if (id === 'app_icon') {
    // Het icoon op je beginscherm: drie vaste maten in icons/. Een telefoon maakt doorzichtig zwart, dus het moet dekkend zijn.
    if (meta.width < 512) { skipped.push([f, `is ${meta.width} px, het app-icoon heeft minstens 512 px nodig`]); continue; }
    if (!(await sharp(src).stats()).isOpaque) { skipped.push([f, 'het app-icoon moet het hele vlak vullen, zonder transparantie']); continue; }
    const dir = PROEF ? outDir : at('icons');
    mkdirSync(dir, { recursive: true });
    let size = 0;
    for (const [name, px] of ICONS) { const buf = await sharp(src).resize(px, px, { fit: 'fill' }).removeAlpha().png({ compressionLevel: 9 }).toBuffer(); writeFileSync(join(dir, name), buf); size += buf.length; }
    done.push({ id, row, out: 'icons/', w: 512, h: 512, size, orig: statSync(src).size, how: '180, 192 en 512 px', warn: [], src: f, icon: createHash('sha256').update(readFileSync(src)).digest('hex').slice(0, 8) });
    say(`✓ icons/                           ${ICONS.map(x => x[1]).join(', ')} px`);
    continue;
  }
  const [mw, mh] = MAX[row.ratio] || [meta.width, meta.height];
  const resize = meta.width > mw ? { width: mw, height: mh, fit: 'fill' } : null;
  const base = () => (resize ? sharp(src).resize(resize) : sharp(src));
  const lossless = await base().webp({ lossless: true, effort: 6 }).toBuffer();
  const lossy = await base().webp({ quality: 90, alphaQuality: 100, effort: 6 }).toBuffer();
  const png = await base().png({ compressionLevel: 9 }).toBuffer();
  // Verliesvrij tenzij kwaliteit 90 minstens 30% kleiner is (README: kleinste versie die het beeld goed houdt).
  let pick = lossy.length < lossless.length * 0.7 ? ['webp', lossy, 'WebP kwaliteit 90'] : ['webp', lossless, 'WebP verliesvrij'];
  if (png.length < pick[1].length) pick = ['png', png, 'PNG (kleiner dan WebP)'];
  const out = id + '.' + pick[0];
  writeFileSync(join(outDir, out), pick[1]);
  const w = resize ? mw : meta.width, h = resize ? mh : meta.height;
  done.push({ id, row, out, w, h, size: pick[1].length, orig: statSync(src).size, how: pick[2], warn, src: f });
  say(`✓ ${out.padEnd(32)} ${w} × ${h}  ${kb(statSync(src).size)} → ${kb(pick[1].length)}  (${pick[2]})${warn.length ? '  ⚠ ' + warn.join(', ') : ''}`);
} catch (e) { skipped.push([f, 'kan niet gelezen of omgezet worden (' + e.message + ')']); }
for (const [f, why] of skipped) say(`– ${f} overgeslagen: ${why}`);
if (!done.length) {
  fail('Geen enkel beeld kon worden verwerkt.');
}
if (PROEF) { say(`\nProefversies staan in artwork/inbox/proef/. Er is niets gekoppeld of gecommit.`); process.exit(0); }

// ---------- 5. koppelen in de game en status bijwerken ----------
const pics = done.filter(d => !d.icon), icon = done.find(d => d.icon);
// Een nieuw versienummer achter het icoon, anders houdt Safari het oude vast.
if (icon) for (const f of ['index.html', 'manifest.webmanifest']) writeFileSync(at(f), readFileSync(at(f), 'utf8').replace(/(icons\/[\w-]+\.png)(\?v=\w+)?/g, `$1?v=${icon.icon}`));
const imgFile = at('data', 'images.js');
let js = readFileSync(imgFile, 'utf8');
const block = /window\.IMAGES = \{\n([\s\S]*?)\};/;
if (!block.test(js)) fail('window.IMAGES niet gevonden in data/images.js');
js = js.replace(block, (_, body) => {
  const keep = body.split('\n').filter((l) => l.trim() && !pics.some((d) => new RegExp('^\\s*' + d.id + ':').test(l)));
  const add = pics.map((d) => `  ${d.id}: 'images/${d.out}',`);
  return 'window.IMAGES = {\n' + [...keep, ...add].sort().join('\n') + '\n};';
});
writeFileSync(imgFile, js);
const changedSources = save(new Map(done.map(d => [d.row.f, DONE])));
run(process.execPath, ['artwork/sync.mjs']);
run(process.execPath, ['artwork/sync.mjs', '--check']);

// Waar wordt elk beeld gebruikt? (voor de testinstructies)
const dataFiles = readdirSync(at('data')).filter((f) => f.endsWith('.js') && f !== 'images.js');
const storyFiles = existsSync(at('data', 'story')) ? readdirSync(at('data', 'story'), { recursive: true }).map(String).filter((f) => f.endsWith('.js')) : [];   // a story in a file of its own
for (const d of done) {
  d.used = [];
  for (const f of dataFiles) {
    const src = readFileSync(at('data', f), 'utf8');
    for (const m of src.matchAll(new RegExp("(\\w+): \\{[^\\n]*?'" + d.id + "'", 'g'))) d.used.push(m[1]);
  }
  for (const f of storyFiles) for (const m of readFileSync(at('data', 'story', f), 'utf8').matchAll(new RegExp("(\\w+): \\{\\s*(?:title: [^\\n]*\\n\\s*)?art: '" + d.id + "'", 'g'))) d.used.push(m[1]);
}

// ---------- 6. controleren ----------
const checks = [];
let broken = [];   // tests die falen; de beelden gaan dan toch mee, in een concept-PR
for (const dir of ['js', 'data']) for (const f of readdirSync(at(dir)).filter((x) => x.endsWith('.js'))) run(process.execPath, ['--check', join(dir, f)]);
for (const f of storyFiles) run(process.execPath, ['--check', join('data', 'story', f)]);
checks.push('- [x] Alle JS-bestanden zijn geldig');
checks.push('- [x] `node artwork/sync.mjs --check`');
if (existsSync(at('node_modules', 'jsdom'))) {
  say('Tests draaien…');
  const files = readdirSync(at('tests')).filter((x) => x.endsWith('.test.js')).map((x) => join('tests', x));
  try {
    const p = run(process.execPath, ['--test', '--test-reporter=tap', ...files], { maxBuffer: 1 << 28 }).match(/^# pass (\d+)/m);
    checks.push(`- [x] \`npm test\`: ${p ? p[1] : 'alle'} tests geslaagd`);
  } catch (e) {
    broken = [...new Set([...String(e.stdout || '').matchAll(/^\s*not ok \d+ - (.+)$/gm)].map((m) => m[1].trim()))];
    if (!broken.length) broken = ['de tests konden niet draaien: ' + String(e.message).split('\n')[0]];
    checks.push(`- [ ] \`npm test\`: ${broken.length} ${broken.length === 1 ? 'test faalt' : 'tests falen'}, zie hieronder`);
  }
}
if (broken.length) say(`⚠ ${broken.length === 1 ? 'Er faalt 1 test' : 'Er falen ' + broken.length + ' tests'}. De beelden zelf zijn gelukt en gaan gewoon mee${NO_GIT ? '' : ', in een concept-PR'}:\n` + broken.map((x) => '  ✖ ' + x).join('\n'));
else say('✓ Controles geslaagd');

// Originelen uit de inbox halen, zodat ze de volgende keer niet opnieuw meegaan.
const archive = join(INBOX, 'verwerkt');
mkdirSync(archive, { recursive: true });
const archiveOriginals = () => {
  for (const d of done) renameSync(join(INBOX, d.src), join(archive, d.src));
};

if (NO_GIT) { archiveOriginals(); say('\nKlaar zonder git: images/, data/images.js en de productielijst zijn bijgewerkt.'); process.exit(0); }

// ---------- 7. commit, push en pull request ----------
const names = done.map((d) => d.id);
const title = 'Beelden: ' + (names.length <= 3 ? names.join(', ') : names.slice(0, 2).join(', ') + ' en ' + (names.length - 2) + ' andere');
run('git', ['add', 'images', 'data/images.js', ...(icon ? ['icons', 'index.html', 'manifest.webmanifest'] : []), ...changedSources, 'artwork/promptboek.html']);
run('git', ['commit', '-m', title + '\n\n' + done.map((d) => `- ${d.out} (${d.row.nr}, ${d.row.kind}, ${d.w} × ${d.h}, ${kb(d.size)})`).join('\n')]);
committed = true;
say('Pushen naar GitHub…');
run('git', ['push', '-u', 'origin', branch]);
archiveOriginals();

// Waarom werd er om een nieuw beeld gevraagd? Zo zie je in de PR of dat nu is opgelost.
const open = done.flatMap((d) => d.row.rev.filter((r) => !r.done).map((r) => `- [ ] \`${d.id}\` (gevraagd op ${r.date}): ${r.why}`));
const asked = open.length ? '\n## Gevraagde aanpassingen: is dit opgelost?\nDeze staan nu op vervangen. Klopt er een nog niet, zet dan in `artwork/herzieningen.md` de datum terug op een streepje en de status op *Te herzien*.\n\n' + open.join('\n') + '\n' : '';
const body = `## Wat verandert er?
${done.length === 1 ? 'Eén goedgekeurde illustratie gaat' : done.length + ' goedgekeurde illustraties gaan'} de game in. De originelen zijn omgezet met \`artwork/beelden-naar-pr.mjs\`, gekoppeld in \`data/images.js\` en staan in de productielijst op *${DONE}*.

## Soort wijziging
- [x] Afbeeldingen (\`data/images.js\`)

## Beelden
| Nr. | Bestand | Soort | Formaat | Origineel → game | Gebruikt in |
| ---: | --- | --- | --- | --- | --- |
${done.map((d) => `| ${d.row.nr} | \`${d.icon ? d.out : 'images/' + d.out}\` | ${d.row.kind} | ${d.w} × ${d.h} | ${kb(d.orig)} → ${kb(d.size)} (${d.how}) | ${d.used.length ? [...new Set(d.used)].map((u) => '`' + u + '`').join(', ') : (WHERE[d.row.kind] || 'nog geen vaste plek')} |`).join('\n')}
${done.some((d) => d.warn.length) ? '\n**Let op:** ' + done.filter((d) => d.warn.length).map((d) => `\`${d.out}\`: ${d.warn.join(', ')}`).join('; ') + '.\n' : ''}${broken.length ? '\n## Let op: nog niet mergen\nMet deze beelden falen er tests. Vaak verwacht zo\'n test dat het beeld nog niet bestaat. Los ze eerst op:\n' + broken.map((x) => '- ' + x).join('\n') + '\n' : ''}${skipped.length ? '\n**Overgeslagen, nog in de inbox:** ' + skipped.map(([f, why]) => `\`${f}\` (${why})`).join('; ') + '\n' : ''}${asked}
## Waar test ik dit?
1. Open de testversie van deze branch lokaal (\`index.html\`) of na de merge op https://mathijsblokland.github.io/ysmund/develop/.
2. Ga naar de scènes uit de kolom *Gebruikt in* en bekijk het beeld op telefoonformaat (±390 px breed).
3. **Verwacht:** het beeld vervangt het tekstvak, de uitsnede houdt het belangrijkste in beeld en de randen lopen netjes uit in de achtergrond.

## Controle
### Automatisch
${checks.join('\n')}

### Handmatig
- [ ] Uitsnede en randen bekeken op telefoonformaat
- [ ] Geen fouten in de browserconsole
`;
const remote = run('git', ['remote', 'get-url', 'origin']).replace(/\.git$/, '').replace(/^git@github\.com:/, 'https://github.com/');
let url;
if (gh) {
  try {
    const tmp = join(INBOX, 'verwerkt', 'pr-body.md');
    writeFileSync(tmp, body);
    url = run('gh', ['pr', 'create', '--base', BASE, '--head', branch, '--title', title, '--body-file', tmp, ...(broken.length ? ['--draft'] : [])]);
  } catch (e) { say('gh kon de PR niet maken: ' + (e.stderr || e.message).trim()); }
}

if (url) say(`\n✓ ${broken.length ? 'Concept-PR' : 'Pull request'} gemaakt: ${url}`);
else {
  writeFileSync(join(INBOX, 'verwerkt', 'pr-body.md'), body);
  say(`\nDe branch staat op GitHub. Open de PR via:\n${remote}/compare/${BASE}...${branch}?expand=1\nDe beschrijving staat klaar in artwork/inbox/verwerkt/pr-body.md.`);
}
say('Je actieve branch is ongewijzigd gebleven.');
