// Right after a release: keeps saves made by the version that was just released, and gives develop its next number.
//   npm run next -- 0.2.0
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { git, isVersion, newer, versionOf } from './versions.mjs';
const stop = (m) => { console.error('✗ ' + m); process.exit(1); };
const next = process.argv[2]; if (!isVersion(next)) stop('Give the next version, for example: npm run next -- 0.2.0');
try { git('fetch', '-q', 'origin', '+main:refs/remotes/origin/main'); } catch (e) { console.log('Could not fetch main; using the copy that is here.'); }
const out = versionOf('origin/main'); if (!newer(next, out)) stop(`${next} is not newer than ${out}, the release that is online now.`);

if (existsSync(join('tests/saves', out))) console.log(`The saves of ${out} are already kept.`);
else {
  const dir = mkdtempSync(join(tmpdir(), 'ysmund-release-'));
  try {
    execFileSync('tar', ['x', '-C', dir], { input: execFileSync('git', ['archive', 'origin/main'], { maxBuffer: 1 << 30 }) });
    symlinkSync(resolve('node_modules'), join(dir, 'node_modules')); copyFileSync('tests/keep-saves.js', join(dir, 'tests/keep-saves.js'));
    console.log(execFileSync(process.execPath, ['tests/keep-saves.js', out], { cwd: dir, encoding: 'utf8' }).trim());
    cpSync(join(dir, 'tests/saves', out), join('tests/saves', out), { recursive: true });
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const f = 'data/version.js', s = readFileSync(f, 'utf8'); writeFileSync(f, s.replace(/window\.VERSION = '[^']*'/, `window.VERSION = '${next}'`));
// The app carries the same number (app/).
for (const [file, was, now] of [['app/ios/App/App.xcodeproj/project.pbxproj', /MARKETING_VERSION = [\d.]+;/g, `MARKETING_VERSION = ${next};`], ['app/android/app/build.gradle', /versionName "[^"]+"/, `versionName "${next}"`]]) writeFileSync(file, readFileSync(file, 'utf8').replace(was, now));
console.log(`✓ develop is now ${next}. Run npm test, and commit this in a pull request to develop.`);
