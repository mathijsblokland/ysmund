// The story map: one page with every scene, choice, test, effect and condition of the game.
//   npm run verhaalkaart              makes verhaalkaart.html and opens it in your browser
//   npm run verhaalkaart -- <file>    puts it somewhere else and does not open it
// It gives everything away. It is on your own computer and on github.io/ysmund/verhaalkaart (.github/workflows/pages.yml),
// never on ysmund.app: git ignores the file and the build of the game does not take it along.
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { collect } = require('./collect');
const data = collect(), file = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, '..', '..', 'verhaalkaart.html');
fs.writeFileSync(file, fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8').replace('__DATA__', () => JSON.stringify(data).replace(/</g, '\\u003c')));
const s = data.stats, loose = Object.values(data.loose).reduce((a, l) => a + l.length, 0);
console.log(`${s.scenes} scènes, ${s.choices} keuzes, ${loose} losse eindjes. De kaart staat in ${file}`);
if (!process.argv[2]) { const [cmd, ...a] = process.platform === 'darwin' ? ['open'] : process.platform === 'win32' ? ['cmd', '/c', 'start', ''] : ['xdg-open']; const p = spawn(cmd, [...a, file], { detached: true, stdio: 'ignore' }); p.on('error', () => {}); p.unref(); }
setTimeout(() => process.exit(0), 300);
