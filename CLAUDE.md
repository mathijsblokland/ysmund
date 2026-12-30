# Working on Ysmund

## Tests: keep it quick
Mathijs tests every change himself on `develop` and runs the full suite on his own MacBook. Do not make him wait for it.

- **Any normal change:** run `npm run snel` once, at the end. It runs only the tests your change touches. After a change in the engine, the rules or the texts, name them yourself: `npm run snel -- gear trade`. While you work, run only the one test file you need.
- **Only text, styling, pictures or docs:** `npm run check` is enough, or `npm run verhaalcontrole` for a story file.
- **Do not run** `npm test`, `npm run playtest`, `npm run alles` or `npm run story-side` unless Mathijs asks. If a change is risky (saves, sync, fights, the engine's scene flow, the test helper), say so in the pull request and ask him to run `npm run alles`.
- **After a story change on purpose:** the recording has to be made again with `npm run story-record` (some minutes). Do it once, when the story is final.
- Write in the pull request which checks you ran and which you did not. Never tick a check that did not run.
- A new test starts the game as few times as it can: `game()` is the slow part. Long random walks belong in `tests/playtest.js`.
