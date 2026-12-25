# Ysmund: The Dark Beacon

A story-driven fantasy game inspired by Gloomhaven and Frosthaven. You create a hero (folk, background and class) and make choices that steer the story. Checks are resolved with a Fate Deck, and your hero grows through a skill tree. The game also has city and road events.

## Structure
- `index.html`: the page, including all styles. The UI follows the Ysmund UI design study exactly.
- `js/engine.js`: the rules and screens (saving, Fate Deck, fights, levelling, rendering).
- `js/gestures.js`: makes the page behave like an app: no zooming, selecting or dragging outside the map and the skill tree.
- `js/icons.js`: icons and ornaments taken from the design (dividers, corners, shields, seals).
- `docs/ui-colours.md`: which colour belongs to which skill and kind of choice.
- `data/rules.js`: folk, backgrounds, classes, skills, talents, items and enemies.
- `data/lang-en.js`: all English text. To add another language, copy this file.
- `data/intro-en.js`: the story intro shown before you create your hero.
- `data/chapter1*.js`: chapter 1 (acts I–III, side quests, scenarios, events). `chapter1-journal.js` holds the quest steps, rewards and "your choices shaped this" for the Quest Journal.
- `data/world.js`: the Rimewild, the open world after chapter 1: places, roads, day and night, place quests and events.
- `data/tavern.js`: games at the inns, played with the Fate Deck: the drinking contest (Ysmund), Goblin's Eye (Greyhold), Dragon's Dice (Saltmere) and arm wrestling (Hvitmark).
- `data/stories.js`: small stories (side quests) about people you already know: The Empty Chair (Greta), Honest Smugglers (Mira), Supper's Cold (Doran and Pell) and A Matter of Business (Ismay).
- `data/mapterrain.js` and `js/mapart.js`: the map of the Rimewild, drawn by code instead of one big picture: coast, land, ice, names, little drawings and fog. Change the land in `data/mapterrain.js`; each place gets a small round picture (`place_<id>`) above its pin.
- `data/trade.js`: trade in the Rimewild: goods, markets, how prices move, the cart, market news and delivery jobs.
- `data/crafting.js`: gathering, cooking and crafting: materials, where you find them, stations, recipes and how you learn them.
- `data/caravan.js`: carts, crew roles, wages and moods, named crew with their life mottos, and people for hire at the inns.
- `data/expeditions.js`: search parties: the sites your crew can search, how hard they are, what they find and how long a site needs to grow back.
- `data/chapter2.js`: chapter 2, The Hollow Below: the scenes under Greyhold, its fights, its quest and its endings.
- `manifest.webmanifest`, `sw.js`, `icons/`: the game as an app on your phone. Open the game in Safari or Chrome and choose "Add to Home Screen".
- `data/images.js`: real images go here. Until an image is added, the game shows its description in a placeholder.

## Illustrations

[Browse the illustration library](https://mathijsblokland.github.io/ysmund/artwork/) or read the [artwork workflow](artwork/README.md). The library is built from `develop` separately from the game.

## Running
Open `index.html` in a browser. Progress is saved in `localStorage` (3 journals).

## Testing
```
npm install
npm run check      # syntax check of all scripts
npm test           # regression tests (tests/*.test.js), one per fixed bug
npm run playtest   # plays the game 40 times with random choices (npm run playtest -- 100 for more)
```

For now these run locally before every pull request. On GitHub they run only when you put the label `run-tests` on a pull request, or by hand (Actions → Tests → Run workflow, `.github/workflows/tests.yml`).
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
- `main`: the released version. Now and then `develop` is merged into `main` as a release.

Both are on GitHub Pages, built by `.github/workflows/pages.yml`:
- Release (`main`): https://mathijsblokland.github.io/ysmund/
- Test (`develop`): https://mathijsblokland.github.io/ysmund/develop/

The test version keeps its own saves, so testing never touches your journals in the release.
