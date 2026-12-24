# Bond Blast

A browser puzzle game for JEE/NEET students. Drop atoms so they touch and form real molecules. Open `index.html` to play; there is no build step.

- `engine.js`: rules, molecules and levels (no page code)
- `index.html`: screens, art, sound and saving
- `test/tune.js`: a bot that plays every level. `node test/tune.js` reports wins; `--write` sets new move limits after you edit levels
- `test/play.js`: browser check. `node test/play.js <screenshot folder>` (needs Playwright)

Progress is saved in the player's own browser. There are no ads, accounts or tracking.
