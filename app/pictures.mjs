// Makes the icons and start screens of the app from the icon of the game. Run again when the icon changes:
//   node pictures.mjs            (uses ../icons/icon-512.png)
//   node pictures.mjs big.png    (better: the original, 1024 pixels or more)
import { createRequire } from 'node:module';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const sharp = createRequire(new URL('../package.json', import.meta.url))('sharp');
const here = dirname(fileURLToPath(import.meta.url)), src = process.argv[2] || join(here, '../icons/icon-512.png'), DARK = '#0B0F14';
const icon = (n) => sharp(src).resize(n, n, { kernel: 'lanczos3' }).removeAlpha();
const round = (n, r) => Buffer.from(`<svg width="${n}" height="${n}"><rect width="${n}" height="${n}" rx="${r}"/></svg>`);
const cut = async (n, r) => sharp(await icon(n).png().toBuffer()).ensureAlpha().composite([{ input: round(n, r), blend: 'dest-in' }]).png().toBuffer();
const save = (f, buf) => writeFileSync(join(here, f), buf);

save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', await icon(1024).png().toBuffer());
const start = async (w, h, size) => sharp({ create: { width: w, height: h, channels: 3, background: DARK } }).composite([{ input: await cut(size, Math.round(size * 0.22)) }]).png().toBuffer();
for (const x of ['', '-1', '-2']) save(`ios/App/App/Assets.xcassets/Splash.imageset/splash-2732x2732${x}.png`, await start(2732, 2732, 520));

const res = 'android/app/src/main/res/';
for (const d of readdirSync(join(here, res))) {
  const splash = res + d + '/splash.png';
  if (existsSync(join(here, splash))) { const { width, height } = await sharp(join(here, splash)).metadata(); save(splash, await start(width, height, Math.round(Math.min(width, height) * 0.36))); }
  const m = d.match(/^mipmap-(m|h|xh|xxh|xxxh)dpi$/); if (!m) continue;
  const n = { m: 48, h: 72, xh: 96, xxh: 144, xxxh: 192 }[m[1]], f = n * 2.25;
  save(res + d + '/ic_launcher.png', await cut(n, Math.round(n * 0.2))); save(res + d + '/ic_launcher_round.png', await cut(n, n / 2));
  // Android cuts its own shape out of the middle two thirds, so the picture gets a mirrored edge around it.
  const inner = Math.round(f * 0.78), edge = Math.floor((f - inner) / 2);
  const wide = await sharp(await icon(inner).png().toBuffer()).extend({ top: edge, bottom: f - inner - edge, left: edge, right: f - inner - edge, extendWith: 'mirror' }).png().toBuffer();
  save(res + d + '/ic_launcher_foreground.png', wide);
}
console.log('Icons and start screens made from ' + src);
