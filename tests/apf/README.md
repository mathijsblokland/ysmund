# Local playtesting

Use the repository root on feat/ai-playtest. Run `npm ci` once, then `npm run dashboard` at http://127.0.0.1:4178. Use /agents for profiles and /stats for analysis, triage and JSON export. Refresh after a batch. All analysis stays local. Use one writer per profile. No game save or game rule is edited.

## Reproducible cohort

```sh
node tests/apf/experiment.js merchant 150 1000
node tests/apf/experiment.js all 150 2000
```

Per personality this schedules 8 training runs, 16 evolutionary runs (two generations from a fresh profile) and 5 evaluations each for baseline, veteran and champion. The full six-player cohort is 234 sessions. The second argument is the step limit and the third is the seed offset. Training begins at offset, evolution at offset + 100 and matched evaluation at offset + 200. Merchant, explorer and crafter start in the world. The other three start at the intro. The world shortcut uses Ylva with The True Light outcome and the game's current starting city. Historical replays retain the old helper start.

Existing profiles resume. For independent experiments use a fresh profile (download and archive previous knowledge first) and fresh seed ranges. A small score improvement is not evidence of a better game. Inspect repeat rewards, incomplete runs and held-out comparisons.

## Single mode

```sh
npm run aiplay -- --mode train --persona merchant --start world --steps 150 --runs 8 --seed 1000
```

The default baseline ignores stored knowledge. With utility, train explores and updates a table of state/action returns after each run. Rewards are discounted by 0.87 per step. Veteran uses the table without updates. Evolution runs four weight vectors twice on common seeds, retains the top two and mutates each. Champion evaluates the latest winner without training. Every mode starts with empty short-term memory. Stop between sessions to resume from the last complete profile. Keep the same persona, start, step limit, driver, game and player versions. Archive and restore JSON on /agents. Profiles live in playtests/ai/agents.

Game and player versions are file fingerprints. Changing builds separates learning. For version comparisons select both builds and identical seeds, driver, personality, engine, start and budget. Use baseline to isolate game changes. The comparison uses the latest observation per key. Frozen profiles can differ even under the same policy fingerprint.

The score rewards XP, quests, level gains, discovery, trade profit and crafting with penalties for HP loss, deaths, inactivity and unchanged screens. It is an optimization target, not a measure of fun. Signals depend on observed transitions. Fight exits may include unclassified losses. A possible farm requires three successive positive returns within 60 steps each at the same normalized action and scene with matching measured resources, HP and level. Check elapsed time, progression and other costs. Different loops may escape detection. Issue status lives in playtests/ai/issues.json. Historical sessions have no retroactive telemetry.

Optional browser and local model setup are in the root README. Run `node --test tests/aiplay.test.js` for focused checks.
