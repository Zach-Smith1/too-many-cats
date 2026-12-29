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
