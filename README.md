# Ysmund: The Dark Beacon

A story-driven fantasy game inspired by Gloomhaven and Frosthaven. You create a hero (folk, background and class) and make choices that steer the story. Checks are resolved with a Fate Deck, and your hero grows through a skill tree. The game also has city and road events.

## Structure
- `index.html`: the page, including all styles. The UI follows the Ysmund UI design study exactly.
- `js/engine.js`: the rules and the other screens (saving, Fate Deck, levelling, hero, story screens). It starts the parts below and lends them what they need (`PART`).
- `js/old-saves.js`: puts heroes from older versions right when you open them. New events for running worlds are one line here.
- `js/caravan-rules.js` and `js/caravan-view.js`: your cart, supplies, crew and search parties, the rules and the screens. `js/crew-view.js`: looking someone over before they come along, and your crew on the Caravan tab.
- `js/craft-rules.js` and `js/craft-view.js`: crafting, its rules and its screens.
- `js/create-view.js`: making a hero. `js/tree-view.js`: the Skills page. `js/account-view.js`: signing in and out.
- `js/fights.js`: fights, their screen and the battle report. `js/trade.js`: shops and markets. `js/map.js`: the map, travelling and threats.
- `js/scenes.js`: the course of the story: which choices you see, what they bring, events, and what the hero remembers.
- `app/`: the game as an app for iPhone and Android (Capacitor), with its own README (in Dutch).
- `tools/build.mjs`: builds the game that players download, with small pictures; GitHub Pages runs it. `npm run build -- <folder>`. The files in `images/` stay as they are.
- `fonts/`: the fonts of the game (SIL Open Font License).
- `js/device.js`: the layer between the game and the phone: keeping journals, vibration, sound, the reminder and sharing. In the app it uses Capacitor, in a browser the nearest thing.
- `js/savefile.js`: a hero as a file: packs, checks and cleans it, and hands it to the player.
- `js/gestures.js`: makes the page behave like an app: no zooming, selecting or dragging outside the map and the skill tree.
- `js/icons.js`: icons and ornaments taken from the design (dividers, corners, shields, seals).
- `docs/ui-colours.md`: which colour belongs to which skill and kind of choice.
- `docs/release-plan.md`: the plan and decision log for releasing the game as an app (in Dutch).
- `data/rules.js`: folk, backgrounds, classes, skills, talents and items.
- `data/enemies.js`: every enemy as one block: its name, numbers, and what it leaves behind (read by `js/enemies.js`).
- `data/lang-en.js`: all English text. To add another language, copy this file.
- `data/intro-en.js`: the story intro shown before you create your hero.
- `data/chapter1.js`: how chapter 1 works (nights, the middle of the town, dealing the events). Its story is in `data/story`.
- `data/world.js`: the map of the Rimewild, the open world after chapter 1: places, roads and numbers. `js/world-rules.js`: how it works: arriving in a town, gathering, hiring and search parties. Its towns, tasks and events are in `data/story`.
- `data/peace.js`: the puzzle that opens a market that shut you out, new every time, with one right order
- `data/tavern.js` (stakes, rivals, what a game pays), `js/tavern.js` (the rules) and `data/story/open-world/places/inn-games.js` (the texts): games at the inns, played with the Fate Deck: the drinking contest (Ysmund), Goblin's Eye (Greyhold), Dragon's Dice (Saltmere) and arm wrestling (Hvitmark).
- `data/story/`: all the stories, one file each, without code. A folder per chapter and one for the open world, each with its own `side-quests` and `events`. Start one with `npm run nieuw-verhaal -- "The Frozen Bell"` (docs/nieuw-verhaal.md, all words in docs/story-language.md). `js/story.js` turns them into scenes.
- `data/mapterrain.js` and `js/mapart.js`: the map of the Rimewild, drawn by code instead of one big picture: coast, land, ice, names, little drawings and fog. Change the land in `data/mapterrain.js`; each place gets a round picture (`place_<id>`, a full square: the game cuts the circle and draws the rim) above its pin. Never scale the map at rest: Safari blurs a scaled layer, so everything gets its real size (`--s`).
- `data/trade.js`: trade in the Rimewild: goods, markets, how prices move, the cart, market news and delivery jobs.
- `data/crafting.js`: gathering, cooking and crafting: materials, where you find them, stations, recipes and how you learn them.
- `data/caravan.js`: carts, crew roles, wages and moods, named crew with their life mottos, and people for hire at the inns.
- `data/expeditions.js`: search parties: the sites your crew can search, how hard they are, what they find and how long a site needs to grow back.
- `supabase/`: the database for accounts and the online copy of heroes, with a guide to set it up.
- `data/online.js`, `js/online.js`: which database the game uses (none while the address is empty), and signing in.
- `js/tally.js`: numbers about heroes of players without an account, after the game told them so, with a switch in the menu.
- `dashboard/`: numbers for the makers of the game (accounts, heroes, how far they get), at test.ysmund.app/dashboard/. Example numbers while there is no database.
- `js/sync.js`: keeps the heroes on the phone and the ones online the same, and asks when two phones both played on.
- `manifest.webmanifest`, `sw.js`, `icons/`: the game as an app on your phone. Open the game in Safari or Chrome and choose "Add to Home Screen".
- `data/images.js`: real images go here. Until an image is added, the game shows its description in a placeholder.

## Illustrations

[Browse the illustration library](https://mathijsblokland.github.io/ysmund/artwork/) or read the [artwork workflow](artwork/README.md). The library is built from `develop` separately from the game.

## Running
Open `index.html` in a browser. Progress is saved in `localStorage` (3 journals).

## Testing
```
npm install
npm run snel       # only the tests your change touches (npm run snel -- gear: also the tests named gear)
npm run alles      # everything below that checks something: before a release, or after a big change
npm run check      # syntax check of all scripts
npm test           # regression tests (tests/*.test.js), one per fixed bug
npm run playtest   # plays the game 40 times with random choices (npm run playtest -- 100 for more)
npm run verhaalcontrole        # is every story file right? (docs/story-language.md)
npm run verhaalkaart           # the whole story on one page, on your own computer only (docs/story-plan.md)
npm run receptenkaart          # every recipe and material on one page, on your own computer only (docs/crafting-plan.md)
npm run story-diff -- v0.1.2   # what changed in the story since that version (docs/story-plan.md)
npm run craft-record           # after a change to crafting that you wanted: make its recording again (docs/crafting-plan.md)
npm run story-record           # after a change to the story that you wanted: make the recording again
```
A normal pull request needs `npm run snel` only. Run `npm run alles` before a release and after a risky change (saves, sync, fights, the engine). On GitHub the tests run only when you put the label `run-tests` on a pull request, or by hand (Actions → Tests → Run workflow, `.github/workflows/tests.yml`).
To add a test for a fix, copy a test from `tests/pr2-fixes.test.js`. `tests/game.js` starts the real game and lets you jump to a scene, set the next Fate Deck cards and pick choices by their text.

### Autonomous playtests (local, development only)

See the [training and analysis guide](tests/apf/README.md) for experiments, persistent profiles, version comparisons, the world heatmap and issue tracking.

After `npm ci`, run `npm run dashboard` and open http://127.0.0.1:4178.
Pick a player, start and step budget. Select the timestamp of a completed session to inspect choices, replay it, download Markdown or JSON, or use **Kopieer voor chat**. Paste into your chat manually. **Kopieer vergelijking** copies summaries of all listed sessions. No chat integration, remote inference, keys or background uploads. Review game text before sharing. The dashboard works locally and is not required by the game.

```sh
npm run aiplay -- --persona explorer --steps 120 --seed 42
npm run aiplay -- --start world --persona merchant --runs 10 --delay 100
npm run aiplay -- --engine random --steps 60
npm run aiplay -- --replay playtests/ai/<id>.json
```

- Default utility policy scores English labels, button attributes and observed health. It remembers previous actions by scene and penalizes ineffective taps. Profiles: newcomer, strategist, explorer, hasty, merchant, crafter. Random mode ignores personality. These are heuristic preferences, not human opinions. Review loops and empty screens before treating them as bugs.
- DOM uses the real scripts in jsdom with tips off. The new start enters hero creation via the intro. The world shortcut creates Ylva with The True Light outcome. A batch uses one game at a time, closes it between sessions, increments the seed and optionally sleeps 0–5000 ms per action. No hard CPU or RAM cap. Stop terminates the current worker; completed runs remain in playtests/ai (CLI override: --out). Remove old files when done and restart the dashboard.
- Replays use recorded action indices and check hashes of observations after each action. Keep the same game revision and driver. They do not compare hidden state. Interrupted steps may lack a complete trace. Reports include a sample around findings and the end. JSON contains all logged choices.
- Optional browser: `npm install --no-save playwright`, then `npx playwright install chromium` or set CHROMIUM_PATH. Run `npm run aiplay -- --browser` or `--live` for a visible 390×844 window. Only new starts. Uses an isolated context, local index.html and local art, blocks HTTP(S), uses real clicks and captures the final screen on flagged runs. Browser timing may differ. This is not a visual design review.
- Optional offline model: install llama.cpp with llama-cli on PATH and set APF_GGUF to a local GGUF file before starting. Use --engine local. This starts a new process per turn, uses local inference resources and requires a numeric answer. Utility is faster and needs no model.

## Working on changes
Every change goes through a pull request. The template in `.github/pull_request_template.md` asks what changed, where to test it, and which checks were run.

## Branches and releases
- `develop`: the test version. Every pull request goes into `develop`.
- `main`: the released version. Every merge into `main` is a release.

The version is in `data/version.js`. In `develop` it is always the *next* release. The title screen and the menu show it; the test version adds which build it is.

Making a release:
1. Is everything in `develop` tested? Open a pull request from `develop` into `main`, called "Release 0.1.0". `npm run release-notes` prints the text for it.
2. Merge it. `.github/workflows/release.yml` makes the tag `v0.1.0` and a page under Releases, and GitHub Pages puts it online.
3. Run `npm run next -- 0.1.5` (while we are in development, every update raises only the last number) and commit that to `develop`. It keeps a few heroes from the release in `tests/saves/`, so the tests can prove that later versions still open them.

Something wrong with a release? Under Actions, run **Cloudflare** (on `main`) and **GitHub Pages** by hand and give the older tag (`v0.1.0`). It stays online until the next push, so repair `develop` and make a new release.

Both are on GitHub Pages, built by `.github/workflows/pages.yml`:
- Release (`main`): https://mathijsblokland.github.io/ysmund/
- Test (`develop`): https://mathijsblokland.github.io/ysmund/develop/
- Story map (`develop`, gives the whole story away; not on ysmund.app): https://mathijsblokland.github.io/ysmund/verhaalkaart/

The game is ready to move to `play.ysmund.app` and `test.ysmund.app` on Cloudflare: see [hosting/README.md](hosting/README.md) (in Dutch).

The test version keeps its own saves, so testing never touches your journals in the release.

