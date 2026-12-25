# Local playtesting

Use the repository root on feat/ai-playtest. Run `npm ci` once, then `npm run dashboard` at http://127.0.0.1:4178. Use /agents for profiles and /stats for analysis, triage and JSON export. Refresh after a batch. All analysis stays local. Use one writer per profile. No game save or game rule is edited.

## Reproducible cohort

```sh
node tests/apf/experiment.js merchant 150 1000
node tests/apf/experiment.js all 150 2000
```

Per personality this schedules 8 training runs, 16 evolutionary runs (two generations from a fresh profile) and 5 evaluations each for baseline, veteran and champion. The full eight-player cohort is 312 sessions. The second argument is the step limit and the third is the seed offset. Training begins at offset, evolution at offset + 100 and matched evaluation at offset + 200. All eight personas start at the intro. The optional fourth argument selects new (whole adventure), chapter1 (stop at the chapter boundary) or world (synthetic sandbox only). The world shortcut uses Ylva with The True Light outcome and the game's current starting city. Historical replays retain the old helper start.

Existing profiles resume. For independent experiments use a fresh profile (download and archive previous knowledge first) and fresh seed ranges. A small score improvement is not evidence of a better game. Inspect repeat rewards, incomplete runs and held-out comparisons.

## Single mode

```sh
npm run aiplay -- --mode train --persona merchant --start world --steps 150 --runs 8 --seed 1000
```

The default baseline ignores stored knowledge. With utility, train explores and updates a table of state/action returns after each run. Rewards are discounted by 0.87 per step. Veteran uses the table without updates. Evolution runs four weight vectors twice on common seeds, retains the top two and mutates each. Champion evaluates the latest winner without training. Every mode starts with empty short-term memory. Stop between sessions to resume from the last complete profile. Keep the same persona, start, step limit, driver, game and player versions. Archive and restore JSON on /agents. Profiles live in playtests/ai/agents.

Game and player versions are file fingerprints. Changing builds separates learning. For version comparisons select both builds and identical seeds, driver, personality, engine, start and budget. Use baseline to isolate game changes. The comparison uses the latest observation per key. Frozen profiles can differ even under the same policy fingerprint.

The score rewards XP, quests, level gains, discovery, trade profit and crafting with penalties for HP loss, deaths, inactivity and unchanged screens. It is an optimization target, not a measure of fun. Signals depend on observed transitions. Fight exits may include unclassified losses. A possible farm requires three successive positive returns within 60 steps each at the same normalized action and scene with matching measured resources, HP and level. Check elapsed time, progression and other costs. Different loops may escape detection. Issue status lives in playtests/ai/issues.json. Historical sessions have no retroactive telemetry.

Optional browser and local model setup are in the root README. Run `node --test tests/aiplay.test.js` for focused checks.

## Nightly experiments on macOS

Use a dedicated worktree on a fixed commit. These runs use jsdom and local utility scoring. They have their own results and fresh profiles per experiment, under `playtests/ai/nights`. Leave the Mac on power with the lid open.

```sh
npm run playtest:nightly -- --benchmark --workers 3
caffeinate -i npm run playtest:nightly -- --hours 8 --workers 2 --steps 500
```

The benchmark runs the same short merchant sample with one through the specified number of simultaneous processes. Choose the smallest count giving good throughput on your machine. Default two, range one to four. Each process runs one session with a 768 MiB V8 old-space limit. This is not a hard limit on total memory. Peak RSS, cumulative worker CPU time, system load and free RAM/disk are sampled. Scheduling stops below 3 GiB free disk. A deadline stops new sessions; in-flight sessions may overrun. Ctrl+C interrupts the CLI, workers that have not committed are retried on resume. Use the actual ID printed on startup:

```sh
npm run playtest:nightly -- --resume night-1234567890 --hours 4 --workers 2
```

Resume gives a new time allowance and uses the original seed, rounds and training settings. Keep Node, game and player versions unchanged. Complete session directories are atomic. Worker crashes leave partial directories excluded from analysis. A logged game error during training blocks that personality to avoid training on corrupt state. Review the error and start a fresh experiment after fixing the game.

Use --start new (default) for a continuous adventure, --start chapter1 to stop at the chapter boundary or --start world for explicit sandbox testing. Full runs start at hero creation through the intro and preserve the character. The step budget is a ceiling. Reaching it before the end is inconclusive. Terminal endings stop the session instead of restarting. Replays recorded using the old behavior retain their original steps. Prior nightly profiles require the original checkout to resume. Game Health groups new results by persona and mode. The sandbox is excluded from chapter metrics. World day milestones record the first observed state on or beyond each relative day (1, 5, 10, 25, 50, 100, 250 and 500). Compare the actual elapsed day in the export when travel skips days.

Each round uses eight personalities, including Farmer and Exploiter. Per personality the defaults are 8 training runs, 2 generations of 8 runs and 20 held-out triples (baseline, veteran, champion). That is 672 sessions per round. Rounds continue until the deadline or the round cap. Use `--rounds 1` for one round. The default seed is 42000. Use the same seed and step budget across builds for regression comparisons. Use a different seed range to replicate findings. Each personality runs sequentially against its own immutable prior profile. Training, evolutionary evaluation and held-out comparisons use separate ranges.

Start `npm run dashboard` in the same worktree and visit http://127.0.0.1:4178/health. Refresh for updates. Check failed sessions separately. The learning curve shows training performance. Only compare evaluation results on matched seeds and inspect progress, repetition and profit alongside score. Automatic regression compares matched fixed-player observations from the previous night with the same step budget. A changed player version can confound results. Coverage counts registered identifiers and only observed interactions. Some content can be mutually exclusive or unreachable.

Use the JSON analysis for chat. The full tar.gz archive includes profiles and recorded traces. Export after completion for a consistent snapshot. Replay starts from the original start and verifies screen hashes and sampled save-state digests, excluding wall-clock fields. Checkpoints are inspection data, not resumable UI snapshots. Restore the original code separately when replaying an older build. New ordinary runs also store utility alternatives and checkpoints. Raw nightly traces can be checked with `node tests/aiplay.js --replay path/to/trace.json.gz`.
