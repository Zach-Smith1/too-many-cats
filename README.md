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
