// The text of a release: everything in What's new that the last release did not have.
//   node tools/release-notes.mjs [ref of the last release, default origin/main]
import { newsOf } from './versions.mjs';
const old = new Set(newsOf(process.argv[2] || 'origin/main').map((n) => n.v)), plain = (t) => t.replace(/<\/?b>/g, '**').replace(/<[^>]+>/g, '');
const fresh = newsOf().filter((n) => !old.has(n.v));
console.log(fresh.length ? fresh.map((n) => `## ${plain(n.title)}\n${n.items.map((i) => '- ' + plain(i)).join('\n')}`).join('\n\n') : 'Small repairs.');
