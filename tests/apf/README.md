# Local playtesting

Use the repository root on feat/ai-playtest. Run `npm ci` once, then `npm run dashboard` at http://127.0.0.1:4178. Use /agents for profiles and /stats for analysis, triage and JSON export. Visible pages poll every five seconds. All analysis stays local. Use one writer per profile. No game save or game rule is edited.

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

Game and player versions are file fingerprints. The game fingerprint includes index.html and all JavaScript files under data and js, including nested stories and crafts. Older runs may omit nested content from their fingerprint. Changing builds separates learning. For version comparisons select both builds and identical seeds, driver, personality, engine, start and budget. Use baseline to isolate game changes. The comparison uses the latest observation per key. Frozen profiles can differ even under the same policy fingerprint.

The score rewards XP, quests, level gains, discovery, trade profit and crafting with penalties for HP loss, deaths, inactivity and unchanged screens. It is an optimization target, not a measure of fun. Signals depend on observed transitions. Fight exits may include unclassified losses. A possible farm requires three successive positive returns within 60 steps each at the same normalized action and scene with matching measured resources, HP and level. Check elapsed time, progression and other costs. Different loops may escape detection. Issue status lives in playtests/ai/issues.json. Historical sessions have no retroactive telemetry.

Optional browser and local model setup are in the root README. Run `node --test tests/aiplay.test.js` for focused checks.

## Isolated CLI runs

Run npm ci once in the checkout where you want results. Both npm run aiplay and npm run playtest:nightly start from a detached worktree under the system temporary directory. Git must be available. Wait for the night ID or the snapshot manifest before editing or switching branches. Later workers, retries, automatic replays and audit tests load the same source files.

The recorded commit is HEAD at launch. A private Git index captures the current on-disk contents, including staged and unstaged edits, deletions and non-ignored untracked files. This stores local Git objects without committing, stashing or changing your index. Keep secrets ignored. The snapshot links the checkout's node_modules, so avoid reinstalling packages while running. Allow enough space for another checkout including artwork.

Outputs stay under playtests/ai in the launching checkout. An explicit aiplay --out still overrides the results directory. Nightly metadata lives in nights/<id>/manifest.json. Standalone and benchmark invocations use snapshots/<uuid>/manifest.json. Each records snapshot, commit, snapshotTree, build, policy and Node version. The original nights/<id>/pause file and dashboard still use the same paths.

A pause, interruption or crash retains the snapshot. Resume reuses it and checks the recorded fingerprints. If the temporary checkout disappeared, the runner recreates it from the saved commit and local tree object, including uncommitted content. If Git has pruned those objects or verification fails, the experiment stops. Keep the original repository and avoid pruning unreachable objects during an experiment. A JSON export alone cannot restore the snapshot.

If the checked-out branch has no APF npm scripts, run the launcher saved in the original checkout from its root:

    node playtests/ai/resume.cjs --resume night-1234567890 --hours 1 --workers auto --performance max

A successful standalone run, completed schedule or clean deadline removes its worktree after any final checks. The manifest remains for reference. On subsequent launches the runner cleans up its own abandoned worktrees without a live owner or manifest, checking archived nights too. The launcher and manifests are local and ignored by Git.

## Nightly experiments on macOS

These runs use jsdom and local utility scoring. They have their own results and fresh profiles per experiment, under `playtests/ai/nights`. Leave the Mac on power with the lid open.

```sh
npm run playtest:nightly -- --benchmark
caffeinate -i npm run playtest:nightly -- --hours 1 --workers auto --performance max --steps 750 --train 8 --generations 2 --pairs 20 --seed 63000
```

Run the benchmark separately on an otherwise idle machine. It warms each pool and compares the same seeded short games at each concurrency from one through eight (or the specified worker limit). It skips trace writes and recommends the smallest pool within 3% of peak steps/s. Real throughput depends on game length, training and disk activity.

Default concurrency is two. Use `--workers 1` through `--workers 8` or `--workers auto` (normal by default). A preset alone enables auto. `--performance battery`, `normal` and `max` cap concurrency at 2, 6 and 8 respectively. These are scheduling limits, not OS power modes. Auto also respects available CPU parallelism, reserving one core outside max. It starts at up to two workers, probes an extra worker after at least 20 seconds and enough completed games, and rolls back gains below 3% with a 90-second cooldown. Windows use completed steps excluding errors and interrupted sessions. Uneven game lengths can skew short windows. Even fixed counts back off on low estimated available memory or increased macOS swap-outs. Active games finish before workers retire.

Each process runs one game at a time with fresh game state and the assigned personality's saved profile. Workers retire after 16 games or above 512 MiB RSS. The 768 MiB V8 old-space limit does not bound total memory. Game Health shows system CPU, estimated available RAM, worker RSS and throughput since startup or resume. Peak RSS is a process lifetime high-water mark. Compare similar workloads on the same machine. Scheduling stops below 3 GiB free disk. A deadline stops new sessions while active games finish. Once the experiment ID appears, switching branches is safe. Use the actual ID printed on startup:

```sh
npm run playtest:nightly -- --resume night-1234567890 --hours 4 --workers 2
```

Resume gives a new time allowance and uses the original seed, rounds and training settings. Use the same Node version and dependencies. Complete session directories are atomic. Worker crashes leave partial directories excluded from analysis. A logged game error during training blocks that personality to avoid training on corrupt state. Review the error and start a fresh experiment after fixing the game.

Use --start new (default) for a continuous adventure, --start chapter1 to stop at the chapter boundary or --start world for explicit sandbox testing. Full runs start at hero creation through the intro and preserve the character. The step budget is a ceiling. Reaching it before the end is inconclusive. Terminal endings stop the session instead of restarting. Replays recorded using the old behavior retain their original steps. Runs created before snapshot support require the original runner. Game Health groups new results by persona and mode. The sandbox is excluded from chapter metrics. World day milestones record the first observed state on or beyond each relative day (1, 5, 10, 25, 50, 100, 250 and 500). Compare the actual elapsed day in the export when travel skips days.

Each round uses eight personalities, including Farmer and Exploiter. Per personality the defaults are 8 training runs, 2 generations of 8 runs and 20 held-out triples (baseline, veteran, champion). That is 672 sessions per round. Rounds continue until the deadline or the round cap. Use `--rounds 1` for one round. The default seed is 42000. Use the same seed and step budget across builds for regression comparisons. Use a different seed range to replicate findings. Each personality runs sequentially against its own immutable prior profile. Training, evolutionary evaluation and held-out comparisons use separate ranges.

Start `npm run dashboard` in the same worktree and visit http://127.0.0.1:4178/health. Updates appear automatically. Check failed sessions separately. The learning curve shows training performance. Only compare evaluation results on matched seeds and inspect progress, repetition and profit alongside score. Automatic regression compares matched fixed-player observations from the previous night with the same step budget. A changed player version can confound results. Coverage counts registered identifiers and only observed interactions. Some content can be mutually exclusive or unreachable.

Use the JSON analysis for chat. The full tar.gz archive includes profiles and recorded traces. Export after completion for a consistent snapshot. Replay starts from the original start and verifies screen hashes and sampled save-state digests, excluding wall-clock fields. Checkpoints are inspection data, not resumable UI snapshots. Restore the original code separately when replaying an older build. New ordinary runs also store utility alternatives and checkpoints. Raw nightly traces can be checked with `node tests/aiplay.js --replay path/to/trace.json.gz`.

## APF-33 through APF-42 · Research

Use /health after a fresh nightly run. Select a mode under “Routes, builds en beslissingen”.
Scores and tips are diagnostics, not proof of game balance. Do not mix sandbox data with story runs.

- APF-33 and 35 count independent route milestones and observed hero combinations by persona.
  Compare builds on matched seeds and vary a single creation choice with the fork command.
  The Sparkrune can bypass combat. A terminal ending differs from a timeout.
- APF-34 isolates Fate pile shuffles in the DOM harness. The default Fate seed is the world
  seed XOR 0x73ae91bc. Chromium and legacy traces use the original shared RNG.
  Vary only --fate to study the deck. Different paths can consume different numbers of draws.
- APF-36 and 37 measure recovery episodes, repeated observations within twelve actions,
  unchanged observations and stalls. These can include intentional visits or automatic healing.
- APF-38 flags repeated gains and same-day gains with no observed loss of stock, reputation,
  HP, XP or gold. Inspect the event ledger for costs, quest flags and time before declaring an exploit.
- APF-39 branches an untrained utility baseline at a one-based step and zero-based alternative
  index. Replay verifies the prefix, then the agent chooses freely. Use a matching game and policy.
- APF-40 records equipment, inventory outflows, learned perks, combat bonuses and recipes.
  Compare usage with completion cautiously. Later unlocks naturally favour longer runs.
- APF-41 samples changes after 50, 100 and 500 actions from creation, world arrival
  and every tenth completed step preceding a choice. Use a budget above 500.
  Only full windows appear in the selected trace. A fork compares both continuations.
- APF-42 links rule-based investigation tips to the relevant action. No external service is used.

```sh
node tests/aiplay.js --persona strategist --steps 600 --seed 92002 --fate 11
node tests/aiplay.js --persona strategist --steps 600 --seed 92002 --fate 12
# Replace TRACE.json with a baseline trace from playtests/ai. Check log[4].alternatives first.
node tests/aiplay.js --replay TRACE.json --fork 5 --index 1
```

## APF-43 through APF-52 · Shared dashboard

The runner survives a checkout update. Restart the dashboard after changing dashboard code.
The log and stats read completed ordinary and nightly runs in this worktree, including older
traces. No import is needed. The first statistics load decompresses historical traces. Subsequent
updates request only missing sessions. The experiment/task key disambiguates nightly sessions.
Use the experiment, persona, generation at start and mode filters. The stats issue registry links
to the corresponding log, replay and trace. Compare A/B uses matched world and Fate seeds
and excludes training, evolution and failed runs. Select all experiments to compare between them.

Live status shows the latest batch and active workers. Workers send progress via IPC at most once per second. The coordinator saves shared status every two seconds and at shutdown. Old batches have no intermediate HP or position. The rate counts
completed tasks since the most recent start. Remaining time measures the scheduling deadline,
not the time to finish in-flight work. The agents page keeps each experiment separate from
standalone profiles. Generation counts reflect completed sets of eight successful evolution runs.

## APF-53 through APF-72 · Decision planning and validation

The default agent uses local rules and learned values. There is no model download or external call.
Its English label patterns include game-specific prior knowledge. Treat it as a guided player,
especially for first-time discovery tests. Changing the English UI may require updates.

- 53–56. The player opens Quests, expands the main card when needed, reads the first
  unchecked step and remembers the HUD countdown. The calendar before Lantern Night
  does not consume that budget. Logs include phase, objective, remaining nights, goals
  and per-option explanations. Progress bonuses are paid once per observed milestone.
- 57–60. Buy healing supplies, use ability points and rank attacks by visible skill,
  difficulty and damage. Expected damage is a heuristic. During training, recent attacks
  preceding a defeat receive a bounded penalty in similar states. Association does not
  establish causality. Recent action history also discourages unproductive loops.
- 61–62. The audit links payouts to candidate decisions before Draw/Continue. Gold per
  elapsed day includes all spending and income. A zero-day interval has no daily rate.
  Inventory value and incidental rewards need separate review.
- 63. Run `node tests/apf/study.js 68000 5 750` for five matched seeds across five classes.
  These runs use the newcomer policy, Human, Sailor and one point each in Lore, Persuasion
  and Stealth. Runs appear under klasseproef in Stats. Creation is controlled, later
  decisions and random draws may diverge. This experiment measures that one build.
- 64–67 and 71. Specialists use visible recipes, supply actions, market margins, buyer
  hints and upgrade costs. Exploration favours unseen options within a run. Persona goals
  supplement common story milestones. This is not a guarantee of full content coverage.
- 68. Run `node tests/apf/reproduce.js night-123 5` with an actual experiment ID to
  automatically rank and replay up to five flagged traces. This is opt-in to avoid
  doubling nightly CPU work. The tool verifies recorded screen and checkpoint hashes,
  not whether an economic pattern violates game design.
- 69–70 and 72. Game Health shows exit groups and suspected causes for new runs.
  Matched evaluations distinguish score gains from H1 completion, step limits and
  profitable sales. The assessment is exploratory. Repeat across independent seeds.
  Earlier experiments lack the new audit fields. Preserve them in their original checkout.
  See [the game issue checklist](../../GAME-ISSUES.md) for reproduction and retest steps.

### APF-83–96 · chapter benchmark

Use the same build and seed. For a longer follow-up use --steps 1500. For games that reach step 750 the export saves audit.at750. Earlier endings retain their final values. Compare matched persona, seed, mode, round and Fate at the same horizon. A different training horizon can change the weights even before step 750. Run at 750 for a strict repeat. Sandbox starts are separate.

A seeded motivation changes exploration preferences without forcing an ending. Agents use visible chapter badges, journal objectives, locked choices and offers. The last read objective and last matching restriction may be stale. Treat loop, farm and fault labels as leads. Inspect the trace for action IDs and item or gold movements in the marked window.

Nightly evolution selects a challenger on training games. A different challenger plays the incumbent on two fresh seeds starting at round offset 3000 + 8 times the generation index. A promotion requires no chapter completion count to fall and a gain in completion or aggregate score. These extra simulations are summarized in training.validation and excluded from session counts. Two seeds screen candidates only. Use the independent evaluation triples at offset 5000 for learning claims. No validation gate applies to standalone evolution.

After normal completion or deadline, up to three flagged traces are replayed without training. Wait for CLI exit before replacing dependencies. Matching screens and checkpoints show repeatability only. Review status.verification and the analysis tables in Game Health.

### Dashboard overview

The logbook pages through 25 sessions, with filters applied before pagination. Copy comparison covers the visible page. Game Health opens on the newest experiment with completed sessions, Statistics on all experiments. Both poll compact totals every 15 seconds. Live worker status refreshes separately every five seconds. Chapter percentages exclude sandbox starts and sessions missing the relevant telemetry. Failed and interrupted sessions are counted separately.

A background thread indexes completed nightly summary files and standalone JSON files in memory. Restarting the server rebuilds this index on first use. Full statistics (including traces), detailed night analysis and exports are opt-in snapshots. Refresh a snapshot explicitly to include new sessions. No playtest files are removed.

### APF-97–112 · independent checks and free play

```sh
caffeinate -i npm run playtest:nightly -- --hours 0.5 --audit --workers auto --performance max --steps 1500 --train 8 --generations 2 --pairs 20 --seed 63000
```

With --audit each evaluation seed gets baseline (new untrained), veteran, champion and reference (APF-96 decisions and rewards, no training). Training, evolution and promotion checks never use the evaluation seeds. Each round alternates ten familiar seeds with ten from a disjoint range offset by 2^31. The separate range is deterministic. Once used for tuning it is no longer unseen. Use a fresh non-overlapping seed range for subsequent confirmation. Without --audit the existing triple schedule remains available.

Use Game Health's expanded analysis and export. The compact cards pool training and evaluation. Compare physical outcomes by group in the expanded tables. Internal scores with different reward rules are not comparable. Counts of unique scenes depend on session volume. Paired differences are within persona and series, using complete pairs with matching round, seed and Fate. Approximate 95% intervals combine two Wilson bounds on discordant pairs. They are descriptive, assume independent seeds, and do not adjust for multiple comparisons or shared evolving profiles. Failures remain in the group totals. A half-hour may leave few complete pairs.

A terminal outcome is recorded separately from continuing a chapter. Selecting an irreversible route can be useful exploratory coverage. Inspect the trace around the attributed choice. Trading, profitable sales, completed side quests, crafting and exploration are distinct outcomes. No metric measures enjoyment directly. Route preferences and risk cues are heuristics, not ground truth. Stalls require recent lack of progress and at least three distinct seeds per mode and objective. Farm checks replay observed windows for XP and gold, not counterfactual profitability. A repeatable observation still needs investigation.

## APF 113–120 · Farm investigations

Open /health, load the extended view and use Farmonderzoek. The table shows 30 groups with a representative session each. Bekijken opens the example and 5× testen retries its exact action window five additional times in one isolated DOM game. The original trace is read only. For up to ten rounds, use the zero-based farm index within a task.

    node tests/apf/repeat.js night-1798332811280 merchant-0-28 0 10

Use a local run containing trace.json.gz, not just the exported JSON. The build must match. DOM traces store the save and random stream positions immediately before each detected window (step from, before action from + 1). The transient buffer holds up to 16 million UTF-16 units per worker. Only relevant saves go into the trace. The checker loads the journal and restores both streams, accepting it only when the screen hash and normalized save match. Temporary dialogues, older traces and evicted saves can require replaying the recorded prefix from seed. A stored save mismatch after that replay stops verification.

The checker verifies every screen in the original window and attempts five consecutive passes without resetting costs or progress. A moved control must still have a unique identical action ID in a menu of the same size. In Game Health, choose Bekijken for the checkpoint method, phase, round, step, expected and actual action or hash, and available choices on a menu mismatch. A changed route is inconclusive. Results go into farm-TASK-INDEX.json beside the manifest and appear in the next analysis export. Running the same check replaces its previous result. No training or profile updates occur.

The trace records observed changes on each click. A preceding choice on an automatic draw is context, not proof of cause. The summary keeps five example sources, full totals and gross costs. Wealth means cash plus caravan goods at recorded average purchase cost. Missing costs give unknown value. Equipment and materials are tracked separately where available and are not priced. Changes in flags, recipes, locations or quests downgrade evidence. Repeated gains do not establish an unlimited exploit. Activity uses recent detours with observed changes as a proxy for free play. It cannot measure enjoyment.

Use a new night after updating instrumentation. The manifest separates the decision fingerprint from the full runner fingerprint. The frozen regression scenarios in tests/farms.test.js use choices recorded on 6e87374 and game 808d96b6e954. Review changes independently before updating fixtures. Compare audit reference and baseline on common seeds, report held-out seeds separately and retain failures.

## Worker recovery (APF 125–128)

An unexpected worker exit, transport failure or timeout gets up to two retries on fresh processes, within the time and disk limits. Each attempt starts from the same committed profile and scheduled seed. Only completed task directories are published. Game failures remain visible. Explicit worker exceptions (including a changed build or incompatible profile) are never retried automatically.

A failed training dependency blocks that persona. An exhausted evaluation remains missing and other evaluations may proceed. Two consecutive exhausted tasks stop the lane. If there are completed sessions, the runner still verifies up to three candidate traces after a normal deadline or worker failures. A partial failure sets a nonzero exit code. Manual pauses, interrupts and low disk stops skip verification.

Inspect worker-errors.jsonl in the night folder for per-attempt diagnostics. The analysis export includes the latest 20 incidents and recovery counters across resumes. The stderr tail may contain local paths. Resume uses the recorded game and policy. Experiments predating snapshot support must use their original runner.

## Release review (APF 121–124 and 129–132)

Use --audit on a fresh nightly run. After the play budget expires, let the process finish. Replay and regression checks take additional time. Pauses, interrupts and low disk stops skip this phase. The /health expanded view and JSON export show the results. They do not update GitHub issues, game saves, rewards or learned profiles.

- #109–110 use fight-xp, #111 repeats the mine descent, #112 checks the Cold Heart ending, passed heroes and fatal choices, #113 checks recovery, #114–115 use worth. Shared suites run once. A failed check is visible in status.regressions and returns a nonzero process exit. This is coverage of tested scenarios only.
- Up to three distinct farm patterns are tried five more times in isolated games. Same seed, Fate, scene, action, evidence grade and changed resource keys count once across modes. Reward size alone does not establish a new pattern. A changed route is inconclusive. Use the dashboard for individual follow-ups. An identical original trace is distinct from repeating a loop successfully.
- Economy uses the final observed cash and cost-basis caravan value for each observed chapter/day. Positive and negative click deltas give inflow and expenditure. The world starts in the H2 bucket, q_crown opens H3. Averages include only valid evaluations reaching that day. Earlier runs have no daily ledger.
- The last 100 actions provide evidence of detours, trading, gathering, crafting and visible locks. Stagnation takes precedence. A peer on the same seed, mode, start, Fate, series and round may have visited other places or completed other quests. These differences describe whole runs, not prerequisites or proof of enjoyment.
- Automatic comparison prefers a different game build with matching seed, start, step budget and audit mode, then a matching run on the same build. Only shared baseline sessions with identical persona, seed, Fate, start, round and series contribute. Without matches no delta is displayed. Changing the runner can change measurement even when decisions are unchanged.

### Storage

Run these from the repository root. Replace the example ID with a local night.

    npm run playtest:archive -- list
    npm run playtest:archive -- keep 5
    npm run playtest:archive -- keep 5 --apply
    npm run playtest:archive -- move night-1798496144832
    npm run playtest:archive -- restore night-1798496144832

The list reports logical file sizes. The retention preview keeps the five most recent active-folder entries and skips locked, incomplete and failed runs. Only --apply moves eligible nights. Move and restore rename whole directories between nights and nights/.archive on the same volume. This removes old runs from dashboard scans without deleting anything or freeing disk space. Restore before comparing, replaying or resuming. Keep the comparison reference active. The dashboard bundle link can save a portable copy on another volume.


## Reading short benchmarks

Training runs serially within each profile. After all available profiles have finished training, workers share read-only evaluations, dispatching the profile with the most tasks left first. A deadline can still interrupt a set of four modes. Game Health shows usable versus planned sessions per incomplete round and evaluation counts including absent profiles. For eight profiles, eight training sessions, two generations and twenty audit pairs, expect 832 sessions including 80 evaluations per profile.

The activity label uses the last 100 actions. Two productive non-looping detours are evidence of free play. Three sightings of the same blocked condition on one objective take precedence. Mixed activity retains the original stall evidence and remains visible in route comparisons. These observations cannot establish enjoyment or a broken quest.

## Visible interpretation and coverage (APF 139–150)

Use a fresh night after this change. The decision fingerprint now includes the screen reader and driver.
The original reference policy skips the new interpretation bonuses and keeps its original menu ranking.
Neither the game rules nor the rewards are modified. No API key, model or external service is needed.

- APF 139/140: visible.js takes public DOM roles, visible text, quantities and accessible labels.
  Modal dialogs take priority. It reports unfamiliar controls with bounded examples and steps.
  The interpreter receives no save object, scene graph, quest flags, reward data or future outcomes.
  The existing driver still takes separate game-state measurements for logs and replay.
- APF 141–145: recipe rows differ from station tabs. Ingredients use the displayed have/need counts.
  The player can prefer a ready recipe, finish its card draw, notice missing materials and use
  visible cart, crate, workshop, trade and journal hints. Unknown prices remain unknown.
  English labels and shared words are heuristics. A match does not establish a correct route.
  Shortage reminders expire after 40 observations or are replaced by another ingredient list.
- APF 146–148: in Game Health choose Uitgebreide nachtanalyse en export laden, then
  Wat herkent de speler? Training, evolution and technical failures are excluded.
  Seen, chosen and measured outcomes count sessions independently. A gain in supplies can also
  come from a quest. Selected options or an open objective alone do not prove player understanding.
  Warnings include unclassified options above 25%, a mechanic seen in at least ten sessions but
  never selected, and crafting in fewer than 10% of at least ten ready-recipe sessions.
  These thresholds flag manual review. They do not determine strategy promotion or test success.
- APF 149/150: an isolated preflight checks the actual journal objective, caravan supplies,
  market and recipe sheet before each night, performance benchmark and standalone batch.
  It uses a disposable test hero. Neither inventory nor decisions transfer to real playthroughs.
  A missing start prevents a valid run. Partial compatibility warnings are recorded.
  Source hashes in manifest.compatibility let Game Health show changed scripts against the
  selected compatible reference. File-to-mechanic links are filename heuristics, not proof of cause.
  Older exports have no per-file comparison.

The export includes audit.understanding per session. Its bounded examples cover frequently
repeated routes since the last observed objective change, repeated positive rewards between
quest changes, and activity after H3. Marks at 750, 1500 and 3000 steps include only sessions
still running at each mark. The last quest change can refer to a side quest. The original stall
flag, raw trace and farm checks remain separate. Look up task and step in the local inspector.

## APF 151–200 · visible decisions and independent evaluation

Run a fresh experiment after updating. A resumed snapshot deliberately keeps the previous policy.
Restart `npm run dashboard` and open http://127.0.0.1:4178/inspect or use Keuze-inspectie
in Game Health. No external model or API is used by the utility engine.

    caffeinate -i npm run playtest:nightly -- --hours 0.5 --workers auto --performance max --steps 1500 --train 8 --generations 2 --pairs 20 --rounds 1 --seed 938472 --audit

- **151–160**. Each playthrough starts with a blank notebook. It connects English dialogue
  cues and locked requirements to the current objective using shared words. It records
  visible headings, facilities, material sources, missing quantities, nights and quotes by
  city and market side. Recent conflicting quotes replace previous ones. Quotes expire on
  a visible day change, other observations expire by attention span. At most 96 notes survive.
- **161–170**. A short plan favors optional trading, crafting, discovery or quest activity.
  The visible clock can interrupt optional work. Costs, affordability, remembered prices,
  risk and missing materials influence the ranking. A purchase is inferred from a visible
  cash decrease after confirmation. A sale clears this estimate even if some goods remain.
  Unchanged observations penalize a retry and can park a goal for five turns.
- **171–180**. A separate seeded stream simulates attention, memory span, preference,
  curiosity, risk and detours. Experience levels are persona presets. Repeated screens
  can produce boredom and voluntary stops. These are behavioral proxies, not evidence of
  enjoyment or human frustration. The reference skips this layer.
- **181–190**. Select two completed nightly evaluations. Match seeds manually when comparing
  players. Filter by mismatch, unknown choice or remembered evidence. The log preserves the
  pre-click plan, alternatives, extra points and reasons. A forced choice is marked. The
  observer checks the next step only. A changed state is a weak prediction, and a delayed
  effect can look like a miss. The compact audit.decisions export includes counts and up
  to four examples. Detailed evidence lives in the individual local traces. Older runs
  cannot reconstruct missing explanations.
- **191–200**. review.quality pairs each mode with reference within build, policy, seed,
  Fate, start, persona, round and series. It reports H2, side activities, profitable sales,
  recipes and stalls independently. Training overlaps, duplicate modes, missing references
  and errors are excluded from paired estimates. The separate series is a diagnostic
  holdout. A 15 percentage point drop in relative performance with at least five distinct
  seeds per series prompts review. This is a heuristic, not a significance test.
  Check suspected agent misunderstandings, shared obstacles and runtime errors by replay.
  Existing legacy heuristics still use scene identifiers and named routes. The public
  notebook and planning layer is isolated from saves. Renaming and hidden-field tests cover
  that layer only. The reference fixture freezes a short trace on the current game build.

Run `node --test tests/cognition.test.js tests/understanding.test.js tests/farms.test.js`
for focused checks. Avoid tuning on the holdout or drawing conclusions from H3 alone.
