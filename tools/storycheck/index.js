// Is every story file right?   npm run verhaalcontrole
const { check, show } = require('./check'), { world, storyFiles } = require('./world');
const r = check(storyFiles(), world()), n = (k, one, more) => `${k} ${k === 1 ? one : more}`;
if (r.errors.length) console.log(`\nFOUT\n${show(r.errors)}`);
if (r.hints.length) console.log(`\nLET OP (mag, maar kijk even)\n${show(r.hints)}`);
console.log(`\n${n(r.stories, 'verhaal', 'verhalen')} gelezen: ${r.errors.length ? n(r.errors.length, 'fout', 'fouten') : 'geen fouten'}, ${n(r.hints.length, 'keer', 'keer')} "let op".`);
process.exit(r.errors.length ? 1 : 0);
