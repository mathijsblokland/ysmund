// Small helpers for the release tools: reading a version and the news from any point in git.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
export const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 28 });
const run = (code) => { const w = {}; runInNewContext(code, { window: w }); return w; };
const file = (f, ref) => { try { return ref ? git('show', `${ref}:${f}`) : readFileSync(f, 'utf8'); } catch (e) { return ''; } };
export const versionOf = (ref) => run(file('data/version.js', ref)).VERSION || '0.0.0';   // 0.0.0: everything from before the first release, 0.1.0
export const newsOf = (ref) => run(file('data/news.js', ref)).NEWS || [];
export const isVersion = (v) => /^\d+\.\d+\.\d+$/.test(v || '');
export const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
