// Builds the game that people download: the same game, with smaller pictures. The files in images/ are never changed.
//   node tools/build.mjs <folder>              for the web: every picture gets a version, so it is fetched only when it changed
//   node tools/build.mjs <folder> --app        for the app: everything is inside, so no versions and no offline copy (sw.js)
//   --host                                     adds the rules for our own web address (_headers, read by Cloudflare)
//   --live                                     with --app: the app uses the live database (for the stores); without it the test one
//   --develop                                  the test version: its own saves, title and app name
// Small pictures are kept in .cache/pictures, so the next build only has to make the new ones.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { cpus } from 'node:os';
import { execFileSync } from 'node:child_process';

const root = process.env.YSMUND_ROOT ? resolve(process.env.YSMUND_ROOT) : dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2), APP = args.includes('--app'), DEV = args.includes('--develop'), HOST = args.includes('--host'), LIVE = APP ? args.includes('--live') : !DEV, out = args.find((a) => !a.startsWith('--'));
if (!out) { console.error('Usage: node tools/build.mjs <folder> [--app [--live]] [--host] [--develop]'); process.exit(1); }
const to = resolve(out), at = (...p) => join(root, ...p);
if (to === root || root.startsWith(to + '/')) { console.error('Choose a folder of its own to build in.'); process.exit(1); }

// How wide a picture can appear: the game is at most 430 points wide, and a sharp phone has 3 pixels per point.
const WIDTH = { scene: 1280, event: 1280, ending: 1280, intro: 1672, cart: 960, race: 720, enemy: 720, portrait: 720, card: 720, class: 640, item: 512, mat: 512, origin: 512 };
const QUALITY = 82, RECIPE = `1-${QUALITY}`;   // change the number when the way pictures are made changes

rmSync(to, { recursive: true, force: true }); mkdirSync(join(to, 'images'), { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', ...(APP ? [] : ['sw.js', 'check.html', 'privacy.html'])]) if (!/^(check|privacy)\.html$/.test(f) || existsSync(at(f))) cpSync(at(f), join(to, f));
for (const d of ['js', 'data', 'fonts', 'icons']) cpSync(at(d), join(to, d), { recursive: true });

const files = readdirSync(at('images')).filter((f) => /\.(webp|png)$/.test(f)), cache = at('.cache', 'pictures');
mkdirSync(cache, { recursive: true });
const { default: sharp } = await import('sharp'); sharp.concurrency(1);
const version = {}; let before = 0, after = 0, made = 0;
async function picture(f) {
  const src = readFileSync(at('images', f)), max = WIDTH[basename(f).split('_')[0]] || 0;
  const hash = createHash('sha256').update(RECIPE + '-' + max + '-').update(src).digest('hex').slice(0, 10), kept = join(cache, hash + extname(f));
  let buf = existsSync(kept) ? readFileSync(kept) : null;
  if (!buf) {
    const small = extname(f) === '.webp' ? await sharp(src).resize(max ? { width: max, withoutEnlargement: true } : null).webp({ quality: QUALITY, alphaQuality: 90, effort: 5 }).toBuffer() : src;
    buf = small.length < src.length ? small : src; writeFileSync(kept, buf); made++;
  }
  writeFileSync(join(to, 'images', f), buf); version['images/' + f] = hash.slice(0, 8); before += src.length; after += buf.length;
}
const todo = [...files]; await Promise.all(Array.from({ length: Math.max(1, cpus().length) }, async () => { while (todo.length) await picture(todo.pop()); }));

const edit = (f, change) => { const p = join(to, f), old = readFileSync(p, 'utf8'), now = change(old); if (now === old) throw new Error('Nothing to change in ' + f); writeFileSync(p, now); };
if (!APP && files.length) edit('data/images.js', (s) => s.replace(/(['"])(images\/[\w./-]+\.(?:webp|png))\1/g, (m, q, f) => (version[f] ? q + f + '?v=' + version[f] + q : m)).trimEnd() + `\nwindow.PICTURES_MB = ${Math.max(1, Math.round(after / 1e6))};   // together, for the switch in the menu\n`);
// In the test version and in the app the version also says which build it is, so you can see that the newest one runs.
if (DEV || APP) {
  let build = ''; try { build = ' ' + execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { /* not a git folder */ }
  if (existsSync(join(to, 'data/version.js'))) edit('data/version.js', (s) => s.trimEnd() + `\nwindow.VERSION_NOTE = '${APP ? 'app' : 'test'}${build}';\n`);
}
if (LIVE && existsSync(join(to, 'data/online.js'))) edit('data/online.js', (s) => s.trimEnd() + "\nwindow.ONLINE_USE = 'live';\n");
if (DEV && existsSync(at('dashboard'))) cpSync(at('dashboard'), join(to, 'dashboard'), { recursive: true });   // the numbers for the makers: test.ysmund.app/dashboard/
if (DEV) {
  edit('js/engine.js', (s) => s.replaceAll("'ysmund_slot_'", "'ysmund_dev_slot_'"));
  edit('index.html', (s) => s.replace(/<title>(.*)<\/title>/, '<title>[develop] $1</title>'));
  edit('manifest.webmanifest', (s) => s.replace('"short_name": "Ysmund"', '"short_name": "Ysmund dev"'));
}
// The game is written in some hundred files, and fetching those one by one takes long on a phone. So the page that people
// download has them behind each other in one file, in the same order. Its version changes only when the game changes.
// The files themselves stay too: the dashboard and check.html use a few of them.
edit('index.html', (s) => {
  const tags = [...s.matchAll(/<script src="([^"]+)"><\/script>\n?/g)], texts = tags.map((m) => `// ${m[1]}\n${readFileSync(join(to, m[1]), 'utf8').trimEnd()}\n;\n`);
  // The first line says where each file begins, so that a fault in game.js:21480 is told as js/engine.js:312 (js/faults.js).
  let line = 3; const lines = tags.map((m, i) => { const at = [line, m[1]]; line += texts[i].split('\n').length - 1; return at; }), code = `window.GAME_LINES = ${JSON.stringify(lines)};\n${texts.join('')}`;
  writeFileSync(join(to, 'game.js'), code); const hash = createHash('sha256').update(code).digest('hex').slice(0, 10); let first = true;
  return s.replace(/<script src="[^"]+"><\/script>\n?/g, () => { if (!first) return ''; first = false; return `<script src="game.js?v=${hash}"></script>\n`; });
});
// A file with a version never changes, so a browser may keep it for a year. Everything else is checked every time.
if (HOST) writeFileSync(join(to, '_headers'), `/images/*
  Cache-Control: public, max-age=31536000, immutable
/game.js
  Cache-Control: public, max-age=31536000, immutable
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Frame-Options: DENY
${DEV ? '  X-Robots-Tag: noindex\n' : ''}/check
  ! X-Frame-Options
  Content-Security-Policy: default-src 'none'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'
`);   // /check (check.html) is made to stand in a small window of the game, also in the app
// Drop small pictures that no picture uses any more.
const used = new Set(files.map((f) => version['images/' + f])); for (const k of readdirSync(cache)) if (!used.has(k.slice(0, 8))) rmSync(join(cache, k));
const mb = (n) => (n / 1e6).toFixed(1) + ' MB';
console.log(`${files.length} pictures: ${mb(before)} became ${mb(after)} (${made} made, ${files.length - made} from the cache). The game is in ${out}.`);
