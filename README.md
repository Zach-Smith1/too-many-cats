# Too Many Cats 2

Drop cats into a magic box. Two of the same cats combine to make a bigger one.

**Play: https://zach-smith1.github.io/too-many-cats/**

Works in any phone or computer browser. To keep it on a phone, use Add to Home Screen.

## Working on it

Plain HTML, CSS and JavaScript with no build step. Serve the folder with any web server (`python3 -m http.server`) and open `index.html`. Pushing to `main` updates the live game within a few minutes.

- `box.js`: rules and physics
- `cats.js`: the drawings
- `finale.js`: the Two Lunas celebration
- `sounds.js`: packed sounds, rebuilt from `sound-sources/` by `node make-sounds.js` (needs ffmpeg)
- `test.js`: `node test.js` runs every check

## Sounds

All CC0. Meows by Joseph Sardin (bigsoundbank.com), purrs by Kerzoven (opengameart.org).

## Daily sharing and offline play

- Daily results include a dated challenge link. Opening an older link lets a friend replay that date without changing their current daily streak. Replays are practice runs (not saved as today's result).
- Finished daily results, cosmetic box unlocks and active theme are stored on the player's device. Sharing uses the system share sheet when available, or the clipboard; players can also save a PNG result card.
- The service worker caches the game for offline play after an initial successful online load. Increment the cache version in `sw.js` when changing the app shell or cached assets.
- Run `node test-extras.js` for sharing, date and cosmetic checks.

## Friend challenges and collection progress

- Daily share links include a self-reported target; friends compare their metric first, then purrs as a tiebreaker. There is no server or verified leaderboard.
- The daily panel lists the previous seven challenges. Practice personal bests are independent of today's stars and streak.
- Six cosmetic palettes unlock from collection or daily progress. The collection panel displays progress and local-only play statistics, including a downloadable JSON journal. It stores aggregate counts on-device (up to 90 recorded dates), never sends data to a server, and cannot measure player-wide retention.
- Run `node test-extras.js` to verify targets, archives and journaling. Optional browser integration checks: `npm install --no-save playwright`, `npx playwright install chromium`, then `node test-browser.cjs`. The checks start a temporary local HTTP server and exercise desktop, mobile, sharing, themes and offline use.

## Permanent progression and weekly play

See [DEVELOPMENT.md](DEVELOPMENT.md) for the phased roadmap. The game adds fourteen permanent achievements, four earned and equipable cat variants, character profiles, finished-run progress and combo/recovery feedback. No variant changes the rules. Weekly local challenges rotate at Monday 00:00 UTC, use an independent deterministic seed, and store their best results separately from daily runs. Shared weekly results link to the game rather than implying a verified ranking. The unfinished weekly run and chain/recovery stats are saved with the existing local game records.

Run `node test-progression.js` for deterministic unlock, storage, recovery, weekly rollover, and ranking tests. The browser suite also tests weekly completion and cosmetic persistence, but requires Chromium.
