// The box, version 2: round cats that fall, roll, nap and merge. No drawing here, so the tests can play it too.
(function (root) {
const B = {};
B.W = 430; B.H = 540; B.DT = 1 / 120;
// Thirteen sizes, then two guests: the Copycat and Zoomies
B.R = [17, 23, 30, 38, 46, 55, 65, 76, 88, 101, 115, 130, 146, 26, 30];
B.TOP = 12; B.COPY = 13; B.ZOOM = 14; B.DASH = 5;
B.LIMIT = 2.4;      // seconds a cat may stick out before the game ends
B.HOLD = 3;         // the most of any one toy you can hold
B.FIRST = 100; B.MORE = 50; B.MOST = 800; // points for the first toy, how much each one after adds, and the ceiling
B.EAR = .425;       // seconds two ears must touch
B.THUD = 7; B.THUDT = .5; // a dropped cat lands heavy for a moment, bigger cats most, so it can shove a stuck one down
const G = 1500, MU = .35, NAP = 9, SUB = 2, ITER = 8, HEAVY = 1.6, BOTTOM = .06, LID = -112;
B.TOOLS = ['shake', 'treat', 'laser', 'vac'];

B.rng = s => { s = (s >>> 0) || 1; const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.at = () => s; f.to = v => { s = v >>> 0; return f; }; return f; };
B.points = k => (k + 1) * (k + 2) / 2;
B.moon = n => 1000 + 500 * n; // two Lunas, when n pairs have already gone this game
const pick = g => {
  const u = g.rk(), v = g.rk(); g.dealt++;
  if (g.dealt > 14 && v < .05) return v < .025 || g.day && g.day.id === 'naps' ? B.COPY : B.ZOOM; // Zoomies would wake every sleeper on a Wednesday
  const k = u < .3 ? 0 : u < .57 ? 1 : u < .8 ? 2 : u < .93 ? 3 : 4;
  return g.dealt < 3 ? k % 3 : k;
};

// Cats, gifts and bumps each get their own dice, so shaking never changes which cats come next
B.start = (seed, day = null) => {
  const g = { r: B.rng(seed), rk: B.rng(seed + 7919), rg: B.rng(seed + 104729), dealt: 0, cats: [], t: 0, id: 4, score: 0, drops: 0, wait: 0, chain: 0, chainT: 0, best: 0,
    inv: { shake: 1, treat: 1, laser: 1, vac: 1 }, fill: 0, need: B.FIRST, prize: null, bag: [], over: false, done: false, naps: 0, earN: 0, combo: 0, merges: 0, moons: 0, shone: 0, ev: [], warm: new Map(), links: new Map(),
    shk: 0, beat: -1, side: 1, laser: 0, dot: null, grace: false, graceT: 0, graceDrop: false, calm: 0, hot: 0, day };
  g.now = pick(g); g.next = pick(g);
  const fresh = () => { g.inv = { shake: 1, treat: 1, laser: 1, vac: 1, ...(day && day.inv) }; g.rg = B.rng(seed + 104729); g.bag = []; g.fill = 0; g.need = B.FIRST; g.prize = null; choose(g); }; fresh();
  if (day) {
    if (day.fill) { const q = B.rng(seed + 31); let last = -1; for (let i = 0; i < day.fill; i++) { let k; do k = q() * 6 | 0; while (k === last); last = k; B.add(g, k, B.clampX(k, 40 + (i * 137 + q() * 60) % 350), B.H - 60 - i * 34); } for (let i = 0; i < 360; i++) B.step(g); g.shone = g.score = g.merges = g.best = g.earN = g.combo = g.naps = g.t = 0; fresh(); g.over = g.done = false; g.ev.length = 0; }
  }
  return g;
};
// ---- putting a game away and getting it back, exactly as it was
const KEPT = ['score', 'drops', 'wait', 'best', 'fill', 'need', 'naps', 'earN', 'combo', 'merges', 'dealt', 't', 'now', 'next'], BODY = ['x', 'y', 'vx', 'vy', 'a', 'w', 'r', 'age', 'still', 'zoom', 'dir'];
B.save = g => ({ v: 1, date: g.day ? g.day.date : 0, n: KEPT.map(k => g[k]), moons: g.moons, inv: { ...g.inv }, prize: g.prize, bag: [...g.bag], dice: [g.r.at(), g.rk.at(), g.rg.at()], cats: g.cats.map(c => [c.k, c.nap ? 1 : 0, ...BODY.map(k => +c[k].toFixed(3))]) });
B.load = (o, day = null) => {
  try {
    const num = v => { if (typeof v !== 'number' || !Number.isFinite(v)) throw 0; return v; }, int = (v, a, b) => { num(v); if (v % 1 || v < a || v > b) throw 0; return v; };
    if (o.v !== 1 || o.date !== (day ? day.date : 0) || o.n.length !== KEPT.length || o.cats.length > 90 || o.dice.length !== 3) return null;
    const g = B.start(1, day && { ...day, fill: 0 }); KEPT.forEach((k, i) => g[k] = num(o.n[i])); for (const k of ['score', 'drops', 'fill', 'naps', 'earN', 'combo', 'merges', 'dealt']) int(g[k], 0, 1e9); int(g.best, 0, B.TOP); g.moons = o.moons === undefined ? 0 : int(o.moons, 0, 1e6); int(g.now, 0, B.ZOOM); int(g.next, 0, B.ZOOM); int(g.need, 1, B.MOST);
    for (const t of B.TOOLS) g.inv[t] = int(o.inv[t], 0, B.HOLD); g.bag = o.bag.map(t => { if (!B.TOOLS.includes(t)) throw 0; return t; }).slice(0, 4); g.prize = B.TOOLS.includes(o.prize) ? o.prize : null; if (!g.prize) choose(g);
    [g.r, g.rk, g.rg].forEach((r, i) => r.to(num(o.dice[i]))); g.cats = []; for (const c of o.cats) { if (c.length !== BODY.length + 2) throw 0; const q = {}; BODY.forEach((k, i) => q[k] = num(c[i + 2])); B.add(g, int(c[0], 0, B.ZOOM), 0, 0, { ...q, nap: !!c[1] }); }
    if (day) { g.day = day; g.shone = B.stars(g); } if (g.cats.some(c => c.r <= 0 || c.r > 200)) return null; mercy(g); return g;
  } catch { return null; }
};
B.add = (g, k, x, y, o = {}) => { const c = { id: g.id++, k, r: B.R[k], full: B.R[k], x, y, vx: 0, vy: 0, a: 0, w: 0, age: 0, still: 0, nap: false, high: 0, sq: 0, ear: 0, long: g.day && g.day.long || 1, zoom: k === B.ZOOM ? B.DASH : 0, dir: 1, stuck: 0, px: x, py: y, ...o }; g.cats.push(c); return c; };
B.clampX = (k, x) => Math.min(B.W - B.R[k] - 1, Math.max(B.R[k] + 1, x));
B.left = g => g.day ? g.day.limit - g.drops : Infinity;
B.drop = (g, x) => {
  if (g.over || g.wait > 0 || g.laser > 0 || B.left(g) <= 0) return false;
  const k = g.now, c = B.add(g, k, B.clampX(k, x), -B.R[k] - 14, { vy: 120, a: (g.r() - .5) * .3, thud: k === B.ZOOM || g.day && g.day.id === 'naps' ? 0 : B.THUDT, heft: 1 + B.THUD * (B.R[k] - B.R[0]) / (B.R[4] - B.R[0]) }); // soft landings on a Wednesday, or nobody would stay asleep
  g.now = g.next; g.next = pick(g); g.wait = .5; g.drops++; g.chain = 0; if (g.grace) g.graceDrop = true;
  g.ev.push({ t: 'drop', c }); return true;
};

// Nobody loses while the cats are still tumbling
const mercy = g => { g.grace = true; g.graceT = 0; g.graceDrop = false; g.calm = 0; for (const c of g.cats) c.high = 0; g.hot = 0; };
const wake = c => { c.nap = false; c.still = 0; };
B.shake = g => { if (g.over || g.inv.shake < 1 || g.shk > 0) return false; spend(g, 'shake'); g.shk = .84; g.beat = -1; g.side = g.r() < .5 ? -1 : 1; mercy(g); g.cats.forEach(wake); g.ev.push({ t: 'shake' }); return true; };
B.vac = g => { const lo = Math.min(...g.cats.filter(c => c.k <= B.TOP).map(c => c.k)), go = g.cats.filter(c => c.k === lo); if (g.over || g.inv.vac < 1 || !go.length) return false; spend(g, 'vac'); mercy(g); g.cats = g.cats.filter(c => c.k !== lo); let p = 0; for (const c of go) p += B.points(c.k); earn(g, p); g.cats.forEach(wake); g.ev.push({ t: 'vac', go, p }); return true; };
B.treat = (g, c) => { if (g.over || g.inv.treat < 1 || !c || c.k >= B.TOP || !g.cats.includes(c)) return false; spend(g, 'treat'); mercy(g); grow(g, c); g.ev.push({ t: 'treat', c }); return true; };
B.laser = (g, x, y) => { if (g.over || g.inv.laser < 1 || g.laser > 0) return false; spend(g, 'laser'); g.laser = 6; g.dot = { x, y }; mercy(g); g.cats.forEach(wake); g.ev.push({ t: 'laser' }); return true; };
const grow = (g, c) => { c.k++; c.full = B.R[c.k]; c.sq = 1; wake(c); reach(g, c.k); };
const reach = (g, k) => { if (k > g.best) g.best = k; };
// Toys come from a shuffled bag of all four, so each turns up equally often. Any you're already full on are passed over.
const choose = g => {
  if (B.TOOLS.every(t => g.inv[t] >= B.HOLD)) { g.prize = null; return; }
  for (;;) { if (!g.bag.length) { g.bag = [...B.TOOLS]; for (let i = 3; i > 0; i--) { const j = g.rg() * (i + 1) | 0; [g.bag[i], g.bag[j]] = [g.bag[j], g.bag[i]]; } } const t = g.bag.pop(); if (g.inv[t] < B.HOLD) { g.prize = t; return; } }
};
const spend = (g, t) => { g.inv[t]--; if (!g.prize) choose(g); };
// Every point fills the bar, so big cats earn toys fastest
const earn = (g, p) => { g.score += p; if (!g.prize) return; g.fill += p; while (g.prize && g.fill >= g.need) { g.fill -= g.need; g.need = Math.min(B.MOST, g.need + B.MORE); g.inv[g.prize]++; g.ev.push({ t: 'gift', tool: g.prize }); choose(g); } if (!g.prize) g.fill = 0; };

const merge = (g, a, b, ears) => {
  const k0 = a.k === B.COPY ? b.k : a.k, top = k0 === B.TOP, k = k0 + 1, ma = a.r * a.r, mb = b.r * b.r, m = ma + mb;
  const x = (a.x * ma + b.x * mb) / m, y = (a.y * ma + b.y * mb) / m; g.cats = g.cats.filter(c => c !== a && c !== b);
  g.chain = g.chainT > 0 ? Math.min(6, g.chain + 1) : 1; g.chainT = 1.1; g.merges++; if (g.chain > 1) g.combo++; if (ears) g.earN++;
  const woke = (a.nap ? 1 : 0) + (b.nap ? 1 : 0), p = (top ? B.moon(g.moons++) : B.points(k)) * g.chain * (woke ? 2 : 1); earn(g, p); g.naps += woke;
  let c = null; if (!top) { const r0 = Math.min(B.R[k] * .72, Math.max(a.r, b.r)); c = B.add(g, k, Math.min(B.W - r0, Math.max(r0, x)), Math.min(B.H - r0, y), { r: r0, vx: (a.vx * ma + b.vx * mb) / m, vy: (a.vy * ma + b.vy * mb) / m - 40, a: a.k === B.COPY ? b.a : a.a, w: (a.w + b.w) / 2, sq: 1 }); reach(g, k); }
  g.ev.push({ t: 'merge', k: top ? B.TOP + 1 : k, x, y, p, chain: g.chain, woke, c, r: Math.max(a.full, b.full), ears: !!ears, copy: a.k === B.COPY || b.k === B.COPY });
};

// An ear is a short stub from the head to its tip. Bodies are still plain circles to the physics.
B.ears = c => { const L = c.long || 1, s = Math.sin(c.a), q = Math.cos(c.a), P = (x, y) => [c.x + (x * q - y * s) * c.r, c.y + (x * s + y * q) * c.r]; return [-1, 1].map(e => [P(e * .55, -.78), P(e * (.55 + .2 * L), -.78 - .3 * L)]); };
const near = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return [a[0] + x * t, a[1] + y * t]; };
// Where a matching pair's ears meet each other, or brush the other cat's head. Null if they don't.
B.earTouch = (a, b) => {
  const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > (a.r + b.r) * (1.04 + .36 * (a.long || 1))) return null; const A = B.ears(a), E = B.ears(b), w = .13 * (a.r + b.r); let hit = null, best = 0;
  const say = (p, q, gap) => { const s = gap - Math.hypot(p[0] - q[0], p[1] - q[1]); if (s > best) { best = s; hit = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; } };
  for (const e of A) for (const f of E) { say(e[1], near(e[1], f[0], f[1]), w); say(f[1], near(f[1], e[0], e[1]), w); }
  const head = (e, c) => { const p = e[1], q = Math.hypot(p[0] - c.x, p[1] - c.y) || 1; if (q < c.r * 1.16 && c.r * 1.16 - q > best) { best = c.r * 1.16 - q; hit = p; } }; for (const e of A) head(e, b); for (const f of E) head(f, a);
  return hit;
};

const kick = g => { // one jolt of the box: everyone goes up and across, and little cats fly furthest
  g.side = -g.side; for (const c of g.cats) { const s = .95 * Math.min(1.25, Math.max(.8, (55 / c.r) ** .3)), high = c.y < B.H * .35 ? .55 : 1; c.vx += g.side * (230 + g.r() * 330) * s + (g.r() - .5) * 420 * s; c.vy = Math.min(c.vy, 0) - (250 + g.r() * 420) * s * high * (g.beat ? .7 : 1); c.w += (g.r() - .5) * 14; } };

// Zoomies laps the edges of the box: to the nearest wall, down it, along the floor under everyone, up the far side, then back.
// `dir` holds the way it's headed (its sign) and which leg it's on (1 to the wall, 2 down, 3 along the floor, 4 up).
B.MUSCLE = 80; B.HEAVE = 500; B.MOSTM = 300; const RUN = 640, CLIMB = 210; // it shoves harder the longer it's stuck
const dash = (g, c) => {
  if (c.zoom === B.DASH) { c.dir = c.x < B.W / 2 ? -1 : 1; mercy(g); g.ev.push({ t: 'dash', c }); }
  const went = Math.hypot(c.x - c.px, c.y - c.py); c.px = c.x; c.py = c.y; c.stuck = went < 3 ? c.stuck + B.DT : Math.max(0, c.stuck - B.DT * 3);
  const s = Math.sign(c.dir) || 1, wall = s < 0 ? c.x < c.r + 3 : c.x > B.W - c.r - 3, floor = c.y > B.H - c.r - 3; let leg = Math.abs(c.dir), to = s;
  if (leg === 1 && wall) leg = 2; else if (leg === 2 && floor) { leg = 3; to = -s; } else if (leg === 3 && wall) leg = 4; else if (leg === 4 && c.y < B.H - CLIMB) leg = 2;
  c.dir = to * leg; if (leg === 1) c.vx = to * RUN; else if (leg === 3) { c.vx = to * RUN; c.vy = 120; } else { c.vx = to * 120; c.vy = leg === 2 ? RUN : -RUN; }
  c.w = (leg === 2 ? -to : leg === 4 ? -to : to) * RUN / c.r;
};

const physics = (g, dt) => {
  const L = g.cats, n = L.length, C = [], old = g.warm, warm = new Map();
  for (const c of L) {
    c.vy += G * dt; if (c.r < c.full) c.r = Math.min(c.full, c.r + c.full * 2.4 * dt); c.m = (c.zoom > 0 && c.zoom < B.DASH ? Math.min(B.MOSTM, B.MUSCLE + c.stuck * B.HEAVE) : c.r) ** -HEAVY / (c.thud > 0 ? c.heft : 1); c.i = 2 * c.m / (c.r * c.r);
    c.w -= 2 * G * BOTTOM / c.r * Math.sin(c.a) * dt; // a slightly heavy bottom, like a roly-poly toy
    const v = Math.hypot(c.vx, c.vy); if (v > 1500) { c.vx *= 1500 / v; c.vy *= 1500 / v; }
  }
  const con = (a, b, nx, ny, pen, key) => { const rv = ((b ? b.vx : 0) - a.vx) * nx + ((b ? b.vy : 0) - a.vy) * ny, o = old.get(key); C.push({ a, b, nx, ny, pen, key, j: o ? o.j : 0, f: o ? o.f : 0, e: rv < -140 ? -rv * .18 : 0, hit: rv }); };
  for (let i = 0; i < n; i++) { const a = L[i], id = a.id * 1e5; if (a.x - a.r < .3) con(a, null, -1, 0, a.r - a.x, id + 1); if (a.x + a.r > B.W - .3) con(a, null, 1, 0, a.x + a.r - B.W, id + 2); if (a.y + a.r > B.H - .3) con(a, null, 0, 1, a.y + a.r - B.H, id + 3);
    for (let j = i + 1; j < n; j++) { const b = L[j], dx = b.x - a.x, dy = b.y - a.y, s = a.r + b.r + .3; if (dx > s || dx < -s || dy > s || dy < -s) continue; const d2 = dx * dx + dy * dy; if (d2 >= s * s) continue; const d = Math.sqrt(d2) || .001; con(a, b, dx / d, dy / d, a.r + b.r - d, id + b.id); } }
  const push = (c, j, f) => { const { a, b, nx, ny } = c, tx = -ny, ty = nx; a.vx -= (j * nx + f * tx) * a.m; a.vy -= (j * ny + f * ty) * a.m; a.w -= f * a.i * a.r; if (b) { b.vx += (j * nx + f * tx) * b.m; b.vy += (j * ny + f * ty) * b.m; b.w -= f * b.i * b.r; } };
  for (const c of C) if (c.j) push(c, c.j, c.f);
  for (let it = 0; it < ITER; it++) for (const c of C) {
    const { a, b, nx, ny } = c, tx = -ny, ty = nx, im = a.m + (b ? b.m : 0), o = c.j; c.j = Math.max(0, o - (((b ? b.vx : 0) - a.vx) * nx + ((b ? b.vy : 0) - a.vy) * ny - c.e) / im); push(c, c.j - o, 0);
    const vt = ((b ? b.vx : 0) - a.vx) * tx + ((b ? b.vy : 0) - a.vy) * ty - (a.w * a.r + (b ? b.w * b.r : 0)), p = c.f, lim = MU * c.j; c.f = Math.min(lim, Math.max(-lim, p - vt / (3 * im))); push(c, 0, c.f - p);
  }
  for (const c of C) { warm.set(c.key, c); if (c.hit < -170) { const q = Math.min(1, -c.hit / 900); if (q > c.a.sq) c.a.sq = q; if (c.b && q > c.b.sq) c.b.sq = q; } } g.warm = warm;
  for (const c of L) if (c.thud > 0 && (c.down = c.down || C.some(q => q.j && (q.a === c || q.b === c)))) c.thud -= dt; // the clock starts when it lands
  const roll = Math.exp(-1.6 * dt); for (const c of C) if (c.j) { c.a.w *= roll; if (c.b) c.b.w *= roll; }
  const air = Math.exp(-.18 * dt), spin = Math.exp(-.7 * dt); for (const c of L) { c.vx *= air; c.w *= spin; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt; if (c.y - c.r < LID && c.vy < 0 && (c.age > 1 || g.grace)) c.vy *= -.3; }
  // ease overlaps apart without adding speed
  for (let it = 0; it < 5; it++) { for (const { a, b } of C) { if (!b) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, p = a.r + b.r - d - .15; if (p <= 0) continue; const q = p * .4 / (a.m + b.m) / d; a.x -= dx * q * a.m; a.y -= dy * q * a.m; b.x += dx * q * b.m; b.y += dy * q * b.m; } for (const c of L) { c.x = Math.min(B.W - c.r, Math.max(c.r, c.x)); c.y = Math.min(B.H - c.r, c.y); } }
};

B.step = g => {
  if (g.over) return; const dt = B.DT; g.t += dt; g.wait = Math.max(0, g.wait - dt); g.chainT = Math.max(0, g.chainT - dt);
  if (g.shk > 0) { const b = Math.floor((.84 - g.shk) / .21); if (b !== g.beat) { g.beat = b; kick(g); } g.shk = Math.max(0, g.shk - dt); }
  if (g.laser > 0) { g.laser = Math.max(0, g.laser - dt); for (const c of g.cats) { const dx = g.dot.x - c.x, dy = g.dot.y - c.y, d = Math.hypot(dx, dy) || 1, q = Math.min(1, d / 40); c.vx += dx / d * 4200 * q * dt; c.vy += (dy / d * 3400 * q - 500) * dt; c.vx *= .985; c.vy *= .985; } if (!g.laser) g.dot = null; }
  for (const c of g.cats) { c.age += dt; c.sq *= .94; if (c.zoom > 0 && c.age > .5) { dash(g, c); c.zoom -= dt; if (c.zoom <= 0) { c.zoom = 0; c.k = 2; c.full = B.R[2]; g.ev.push({ t: 'calm', c }); } } }
  for (let s = 0; s < SUB; s++) physics(g, dt / SUB);
  // bodies touching
  const L = g.cats, used = new Set(), pairs = [], sparks = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], cp = (a.k === B.COPY) !== (b.k === B.COPY) && a.k !== B.ZOOM && b.k !== B.ZOOM; if (!cp && (a.k !== b.k || a.k > B.TOP)) continue; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < a.r + b.r + .8) pairs.push([a, b]); else if (!cp && a.r === a.full && b.r === b.full && g.shk <= 0) { const p = B.earTouch(a, b); if (p) sparks.push([a, b, p]); } }
  for (const [a, b] of pairs) if (!used.has(a) && !used.has(b)) { used.add(a); used.add(b); merge(g, a, b); }
  // ears touching: hold on for a moment and they merge too
  for (const c of g.cats) c.ear = 0; const seen = new Set(); for (const [a, b, p] of sparks) { if (used.has(a) || used.has(b)) continue; const key = a.id * 1e5 + b.id; let l = g.links.get(key); if (!l) { l = { a, b, q: 0 }; g.links.set(key, l); g.ev.push({ t: 'spark', x: p[0], y: p[1], k: a.k }); } l.q += dt / B.EAR; l.x = p[0]; l.y = p[1]; l.on = true; seen.add(key); if (l.q >= 1) { used.add(a); used.add(b); merge(g, a, b, true); g.links.delete(key); } }
  for (const [key, l] of g.links) { if (!seen.has(key)) { l.on = false; l.q -= dt * 3; if (l.q <= 0 || !g.cats.includes(l.a) || !g.cats.includes(l.b)) { g.links.delete(key); continue; } } if (l.on) { l.a.ear = Math.max(l.a.ear, l.q); l.b.ear = Math.max(l.b.ear, l.q); } }
  const linked = [...g.links.values()].some(l => l.on); let fast = 0; for (const c of g.cats) { const v = Math.hypot(c.vx, c.vy); if (v > fast) fast = v; if (c.r < c.full || c.zoom > 0) fast = 999; if (v < 26) c.still += dt; else if (v > 95) wake(c); if (!c.nap && c.still > NAP) { c.nap = true; g.ev.push({ t: 'nap', c }); } }
  const busy = fast > 32 || g.shk > 0 || g.laser > 0 || linked; g.calm = busy ? 0 : g.calm + dt;
  if (g.grace) { g.graceT += dt; if (g.calm > .35 || g.graceT > (g.graceDrop ? 5 : 12)) g.grace = false; }
  let top = 0; for (const c of g.cats) { if (g.grace) { c.high = 0; continue; } if (c.age > 1 && c.zoom <= 0 && c.y - c.r < 0) { if (!linked) c.high += dt; } else c.high = 0; if (c.high > top) top = c.high; } g.hot = top;
  if (top > B.LIMIT) { g.over = true; g.ev.push({ t: 'over' }); return; }
  if (g.day && B.stars(g) > g.shone) g.ev.push({ t: 'star', n: g.shone = B.stars(g) });
  if (g.day && g.drops >= g.day.limit && (g.calm > .7 || g.t - (g.endT = g.endT || g.t) > 9)) { // a third star doesn't end it: everyone gets all their cats
    g.over = g.done = true; g.ev.push({ t: 'over', done: true }); }
};

// ---- the daily challenge: one kind for each day of the week
B.WEEK = [
  { id: 'make', name: 'Big Cat Sunday', unit: 'Biggest cat', limit: 120, tiers: [7, 8, 9] },
  { id: 'score', name: 'Monday Pounce', unit: 'Purrs', limit: 60, tiers: [500, 750, 1000] },
  { id: 'ears', name: 'Long-Ear Tuesday', unit: 'Ear matches', limit: 80, tiers: [2, 4, 7], long: 2.5 },
  { id: 'naps', name: 'Wake-Up Wednesday', unit: 'Sleepers woken', limit: 60, tiers: [1, 3, 5] },
  { id: 'score', name: 'Messy Box Thursday', unit: 'Purrs', limit: 45, tiers: [400, 800, 1100], fill: 22 },
  { id: 'combo', name: 'Friday Pileup', unit: 'Combo merges', limit: 60, tiers: [8, 14, 20] },
  { id: 'score', name: 'Toy Box Saturday', unit: 'Purrs', limit: 80, tiers: [1000, 1500, 1900], inv: { shake: 3, treat: 3, laser: 3, vac: 3 } }
];
B.daily = (y, m, d) => { const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); return { ...B.WEEK[w], date: y * 10000 + m * 100 + d }; };
B.have = g => ({ make: g.best, score: g.score, ears: g.earN, naps: g.naps, combo: g.combo })[g.day.id];
B.stars = g => g.day ? g.day.tiers.filter(t => B.have(g) >= t).length : 0;

// A decent robot player. `clever` also shakes and uses the toys when in trouble.
B.bot = g => {
  const k = g.now, r = B.R[k], topAt = x => { let y = B.H - r, hit = null; for (const c of g.cats) { const s = c.r + r, dx = Math.abs(c.x - x); if (dx < s) { const q = c.y - Math.sqrt(s * s - dx * dx); if (q < y) { y = q; hit = c; } } } return [y, hit]; };
  let best = -1e9, bx = B.W / 2; for (let x = r + 1; x <= B.W - r - 1; x += 7) { const [y, hit] = topAt(x); let v = y * .5 + x * .06; if (hit) v += k === B.COPY ? hit.k <= B.TOP ? hit.k * 60 : -200 : hit.k === k ? 420 : -Math.abs(hit.k - k) * 14 - (hit.k < k ? 45 : 0); if (v > best) { best = v; bx = x; } } return bx;
};
B.clever = g => { if (g.hot < .5 || g.over) return; if (B.shake(g)) return; if (B.vac(g)) return; const c = g.cats.filter(c => c.k < B.TOP && g.cats.some(o => o !== c && o.k === c.k + 1 && Math.hypot(o.x - c.x, o.y - c.y) < B.R[c.k + 1] * 2 + 4)).sort((a, b) => b.k - a.k)[0] || g.cats.find(c => c.k < 3); if (c && B.treat(g, c)) return; B.laser(g, B.W / 2, B.H * .6); };
root.Box = B; if (typeof module !== 'undefined') module.exports = B;
})(typeof self !== 'undefined' ? self : globalThis);
