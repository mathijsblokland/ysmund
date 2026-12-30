// Begin een nieuw verhaal:   npm run nieuw-verhaal -- "The Frozen Bell"
// Bij een hoofdstuk:         npm run nieuw-verhaal -- "The Frozen Bell" --bij chapter-2
// Maakt data/story/open-world/side-quests/frozen-bell.js, met uitleg erin, en zet het in index.html. Meer hoeft er niet: het werkt meteen.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.env.STORY_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const stop = text => { console.error(text); process.exit(1); };
const args = process.argv.slice(2), by = args.indexOf('--bij'), place = by < 0 ? 'open-world' : String(args.splice(by, 2)[1] || '');
if (!/^(open-world|chapter-([2-9]|\d\d))$/.test(place)) stop('Kies na --bij een map: open-world, chapter-2, chapter-3 ... Een verhaal in hoofdstuk 1 werkt anders: kijk naar data/story/chapter-1/side-quests.');
const title = args.join(' ').trim().replace(/\s+/g, ' ');
if (!title) stop('Hoe heet het verhaal? Bijvoorbeeld:  npm run nieuw-verhaal -- "The Frozen Bell"');
if (/[`$\\<>*{}]/.test(title)) stop('Gebruik in de titel alleen letters, cijfers en gewone leestekens.');
const id = title.toLowerCase().replace(/['’]/g, '').normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/^(the|a|an)-(?=.)/, '');
if (!/^[a-z]/.test(id)) stop('De titel moet met een letter beginnen.');
const file = `data/story/${place}/side-quests/${id}.js`, full = path.join(root, file), page = path.join(root, 'index.html');
const others = fs.readdirSync(path.join(root, 'data/story'), { recursive: true }).map(String).filter(f => f.endsWith('.js')), twin = others.find(f => path.basename(f) === id + '.js');
if (twin) stop(`${id}.js bestaat al, in data/story/${path.dirname(twin)}.`);

// A short name for flags and scenes: the last word of the title that says something. Never one that another story has.
const all = others.map(f => fs.readFileSync(path.join(root, 'data/story', f), 'utf8')).join('\n');
const words = id.split('-').filter(x => /^[a-z]{3,}$/.test(x) && !['the', 'and', 'for', 'with', 'from', 'into'].includes(x));
const base = words[words.length - 1] || id.replace(/[^a-z]/g, ''), taken = k => new RegExp(`\\b((flag\\.|q_|st_)${k}|${k}_\\w+)\\b`).test(all);
let key = base; for (const x of ['tale', 'story', 'thing']) if (taken(key)) key = `${base}${x}`;

const text = `// ${title.toUpperCase()}
// Schrijf hier in twee of drie zinnen waar het verhaal over gaat. Dit leest alleen wie het bestand opent, en het staat
// op de verhaalkaart. De regels met uitleg mag je weghalen. Alle woorden: docs/story-language.md
//
// Klaar?  npm run verhaalcontrole   zegt wat er fout is.
//         npm run verhaalkaart      laat het verhaal zien.

STORY({
  id: '${id}',

  // ---------- De taak in het dagboek ----------
  quest: {
    id: 'q_${key}',
    title: \`${title}\`,
    type: 'Side quest',
    where: 'Ysmund',
    glyph: '${title.replace(/^the\s+/i, '').charAt(0).toUpperCase()}', colour: '#5E9A9B',
    text: {
      if: 'quest.q_${key} is done',
      text: 'How it ended.',
      else: 'What you have promised to do.'
    },
    steps: [
      { text: 'What you do first', done: 'flag.${key}_seen' },
      { text: 'What you do last', done: 'quest.q_${key} is done' }
    ],
    choices: [
      { if: 'flag.${key}_seen', text: 'Something you did', note: 'And what came of it' }
    ],
    reward: 'What you get for it'
  },

  // ---------- Waar het verhaal begint: een keuze in een scène die al bestaat ----------
  // Steden: w_ysmund, w_camp, w_greyhold, w_saltmere. Met "show" zeg je wanneer de keuze er staat.
  addTo: {
    w_ysmund: [
      { id: '${id}',
        title: 'What catches your eye in the street',
        show: 'quest.q_${key} is not done',
        starts: 'q_${key}', badge: '@talk', repeat: true,
        go: 'st_${key}' }
    ]
  },

  // ---------- De scènes ----------
  scenes: {

    st_${key}: {
      title: \`${title}\`,
      // Een beeld uit data/images.js.
      art: 'scene_ysmund_square',
      // Elk stuk is een alinea. Een stuk met "if" staat er alleen soms.
      text: [
        'What you see, and who is there.',
        { if: 'flag.${key}_seen', text: 'What is different after you have looked.' }
      ],
      choices: [
        // Een gewone keuze: tekst, wat er verandert, ervaring en waar je heen gaat.
        { id: 'say-yes',
          title: 'Say that you will help',
          show: 'quest.q_${key} is not started',
          starts: 'q_${key}',
          text: '"Good," they say. **New task.**',
          effect: { quest: { q_${key}: 'active' } },
          xp: 2,
          go: '@here' },

        // Een keuze met een test. "success" en "failure" hebben elk hun eigen tekst.
        { id: 'take-a-closer-look',
          title: 'Take a closer look',
          show: 'quest.q_${key} is active',
          once: '${key}_seen',
          check: { skill: 'survival', level: 3 },
          success: { text: 'What you find.', xp: 2, go: '@here' },
          failure: { text: 'What you do not find.', go: '@here' } },

        // Het einde: de taak is klaar.
        { id: 'finish',
          title: 'Do what you promised',
          show: 'quest.q_${key} is active',
          need: 'flag.${key}_seen', needText: 'Take a closer look first',
          text: 'How it ends. **+5 crowns.**',
          effect: { quest: { q_${key}: 'done' }, gold: 5 },
          xp: 8,
          go: 'w_ysmund' },

        // Zorg dat je altijd weg kunt.
        { id: 'back-to-square',
          title: 'Back to the square',
          go: 'w_ysmund' }
      ]
    }
  }
});
`;

const html = fs.readFileSync(page, 'utf8'), lines = html.split('\n'), last = lines.findLastIndex(l => l.startsWith('<script src="data/story/'));
if (last < 0) stop('In index.html staat geen enkel verhaal. Is dit wel de map van Ysmund?');
lines.splice(last + 1, 0, `<script src="${file}"></script>`);
fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, text); fs.writeFileSync(page, lines.join('\n'));
console.log(`Gemaakt: ${file} (en erbij gezet in index.html)

Zo ga je verder:
  1. Open ${file} en schrijf je verhaal. De uitleg staat erbij.
  2. npm run verhaalcontrole     zegt wat er nog niet klopt.
  3. npm run verhaalkaart        laat het verhaal zien, met elke weg erdoorheen.
  4. Open index.html en speel het, met een held die hoofdstuk 1 af heeft. Het begint op het plein van Ysmund.
  5. npm run story-record        maakt de opname opnieuw, zodat de tests je verhaal kennen.
De hele uitleg: docs/nieuw-verhaal.md`);
