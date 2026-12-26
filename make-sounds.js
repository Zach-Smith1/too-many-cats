// Trims the recordings in sound-sources/ and packs them into sounds.js. Needs ffmpeg. Run: node make-sounds.js
// Everything is CC0 (free for any use, no credit needed):
//   Meows: "Meow Cat" 1 to 14 and "Mewing kitten 2 months" by Joseph Sardin, bigsoundbank.com
//   Purrs: "Cat Purr & Meow" by Kerzoven, opengameart.org/content/cat-purr-meow
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), at = f => path.join(__dirname, 'sound-sources', f), SR = 44100;
const CLIPS = { // name: recording, from, to (seconds)
  kitA: ['0372', 1.37, 1.75], kitB: ['0372', 3.07, 3.5],
  mewA: ['1895', .57, .9], mewB: ['1894', 1.17, 1.38], mewC: ['1894', 1.46, 1.72], mrrp: ['1895', 0, .9],
  owA: ['1898', .6, 1.45], owB: ['1896', .66, 1.78], owC: ['1902', .27, 1.45], owD: ['1902', 3.05, 4.22],
  meA: ['1900', .5, 1.62], meB: ['1891', 0, 1.52], meC: ['1889', 1.48, 2.78], meD: ['1897', 1.42, 2.82], meE: ['1901', 4.08, 5.48], meF: ['1893', .68, 2.12], meG: ['1890', .75, 2.03], meH: ['1892', .6, 1.86],
  bigA: ['1893', .2, 2.12], bigB: ['1890', .2, 2.03], bigC: ['1892', .1, 1.86], bigD: ['1900', 0, 1.62] };
// Each cat's own recordings, and how fast they play. 1 is exactly as recorded, and nothing strays far from it
const VOICES = [[['kitA', 1], ['kitB', 1]], [['kitB', .92], ['mewA', 1.25], ['mewC', 1.25]], [['mewA', 1.14], ['mewB', 1.12], ['mewC', 1.12]], [['mrrp', 1.1], ['mewC', 1], ['mewA', 1]], [['owA', 1.08], ['owB', 1.08]], [['owC', 1.04], ['owD', 1.04]], [['meA', 1], ['meB', 1]], [['meC', .97], ['meD', .97]], [['meE', .94], ['meF', .94]], [['meG', .9], ['meH', .9]], [['bigA', .83], ['bigB', .83]], [['bigC', .77], ['bigD', .77]], [['meB', .86], ['meE', .84]], [['owA', 1.08], ['mewA', 1.14], ['meC', .97]], [['mrrp', 1.2], ['mewB', 1.25]]];
const ff = (args, input) => { const r = spawnSync('ffmpeg', ['-v', 'error', ...args], { input, maxBuffer: 1 << 28 }); if (r.status) throw Error(r.stderr + ''); return r.stdout; };
const read = (f, a, b, fx) => { const o = ff(['-i', at(f), '-af', `${fx},atrim=${a}:${b},asetpts=PTS-STARTPTS`, '-ac', '1', '-ar', SR, '-f', 'f32le', '-']); return new Float32Array(o.buffer.slice(o.byteOffset, o.byteOffset + o.length)); };
const mp3 = (x, rate) => ff(['-f', 'f32le', '-ar', SR, '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, '-f', 'mp3', '-'], Buffer.from(x.buffer)).toString('base64');
const level = (x, want) => { let best = 0; const n = SR * .1 | 0; for (let i = 0; i + n < x.length; i += n >> 2) { let s = 0; for (let j = 0; j < n; j++) s += x[i + j] ** 2; best = Math.max(best, Math.sqrt(s / n)); } let g = want / best, top = 0; for (const v of x) top = Math.max(top, Math.abs(v)); g = Math.min(g, .97 / top); return x.map(v => v * g); };
const out = { clips: {}, voices: VOICES, purrs: {} };
for (const [name, [f, a, b]] of Object.entries(CLIPS)) { const x = level(read(`bigsoundbank-${f}.wav`, a, b, `highpass=f=${f === '0372' ? 600 : 110}`), .28), up = SR * .008, down = SR * .07; x.forEach((v, i) => { x[i] = v * Math.min(1, i / up, (x.length - 1 - i) / down); }); out.clips[name] = mp3(x, '80k'); }
// A purr repeats with no seam: its end is blended into its start, then the opening is copied onto the end for the player to loop inside
for (const [name, f, a, b, cut] of [['nap', 'cat_purrsleepy_loop.wav', 0, 5.65, 55], ['glad', 'cat_purractive_loop.wav', 1.45, 4.2, 70]]) { const x = level(read(f, a, b, `highpass=f=${cut},treble=g=7:f=900`), .28), m = SR * .25 | 0, L = x.length - m, y = new Float32Array(L + (SR * .5 | 0)); for (let i = 0; i < L; i++) y[i] = i < m ? x[i] * Math.sqrt(i / m) + x[L + i] * Math.sqrt(1 - i / m) : x[i]; for (let i = L; i < y.length; i++) y[i] = y[i - L]; out.purrs[name] = { loop: L / SR, src: mp3(y, '48k') }; }
fs.writeFileSync(path.join(__dirname, 'sounds.js'), `// Real cats, made by make-sounds.js. CC0 recordings by Joseph Sardin (BigSoundBank) and Kerzoven (OpenGameArt).\nglobalThis.Sounds = ${JSON.stringify(out)};\n`);
console.log(Object.keys(out.clips).length, 'clips,', VOICES.length, 'cats,', Math.round(fs.statSync(path.join(__dirname, 'sounds.js')).size / 1024), 'KB');
