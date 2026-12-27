// The 3D sky behind our pages: a lantern, a rocket and one small world for each game. All shapes are made here, nothing is downloaded.
// The page needs <canvas id="world">. Every element with data-view="lantern|skyfall|space|drakvarn|all" is a stop: the camera flies there when it is in the middle of the screen.
// A button that stops everything that moves by itself: the sky, and the moving 3D models.
{
  let on = null; try { on = localStorage.getItem("lr-still"); } catch (e) { /* no storage */ }
  window.lrStill = on === "1" || (on === null && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const b = document.createElement("button"), models = () => document.querySelectorAll("model-viewer[autoplay], model-viewer[data-moves]");
  const put = () => { b.textContent = window.lrStill ? "Start moving pictures" : "Stop moving pictures"; for (const m of models()) { m.dataset.moves = "1"; if (window.lrStill) { m.removeAttribute("autoplay"); if (m.pause) m.pause(); } else { m.setAttribute("autoplay", ""); if (m.play) m.play(); } } };
  b.type = "button"; b.id = "still"; b.style.cssText = "background:#10231c;color:#f3efe2;border:2px solid #7d9a8c;font:600 15px/1.3 inherit;font-family:inherit;padding:7px 12px;cursor:pointer";
  b.onclick = () => { window.lrStill = !window.lrStill; try { localStorage.setItem("lr-still", window.lrStill ? "1" : "0"); } catch (e) { /* no storage */ } put(); dispatchEvent(new Event("lr-still")); };
  put(); for (const m of models()) m.addEventListener("load", put);
  const h = document.querySelector("header"); if (h) h.append(b);
}
(() => {
  const cv = document.getElementById('world');
  const gl = cv && cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) { document.documentElement.classList.add('flat'); return; }
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- small maths
  const { sin, cos, PI, sqrt, min, max, abs, floor, exp } = Math, TAU = PI * 2;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => sqrt(dot(a, a)), nrm = (a) => mul(a, 1 / (len(a) || 1)), mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => a.map((x, i) => mix(x, b[i], k));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hash = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s); };
  const noise = (p, f = 1) => { const q = mul(p, f), i = q.map(floor), u = q.map((x, k) => { const t = x - i[k]; return t * t * (3 - 2 * t); }); let r = 0; for (let k = 0; k < 8; k++) { const a = k & 1, b = k >> 1 & 1, c = k >> 2; r += hash(i[0] + a, i[1] + b, i[2] + c) * (a ? u[0] : 1 - u[0]) * (b ? u[1] : 1 - u[1]) * (c ? u[2] : 1 - u[2]); } return r; };
  const rgb = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255].map((x) => (x / 255) ** 2.2);
  // a matrix made of three directions and a place
  const mat = (x, y, z, p) => [...x, 0, ...y, 0, ...z, 0, ...p, 1];
  const mm = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const turn = (p, yaw, tilt = 0, s = 1) => { const cy = cos(yaw), sy = sin(yaw), ct = cos(tilt), st = sin(tilt); return mat([cy * s, sy * st * s, -sy * ct * s], [0, ct * s, st * s], [sy * s, -cy * st * s, cy * ct * s], p); };
  const aim = (p, dir, s = 1, up = [0, 1, 0]) => { const z = nrm(dir), x = nrm(cross(up, z)), y = cross(z, x); return mat(mul(x, s), mul(y, s), mul(z, s), p); };

  // ---- shapes: every triangle has its own colour and one flat side, glow 0 to 1
  class Shape {
    constructor() { this.v = []; }
    tri(a, b, c, col, glow = 0) { const n = nrm(cross(sub(b, a), sub(c, a))); for (const p of [a, b, c]) this.v.push(...p, ...n, ...col, glow); return this; }
    quad(a, b, c, d, col, glow) { return this.tri(a, b, c, col, glow).tri(a, c, d, col, glow); }
    // rings of [radius, height, colour, glow] turned around an axis
    lathe(rings, n, at = [0, 0, 0], up = [0, 1, 0]) {
      const y = nrm(up), x = nrm(abs(y[1]) > 0.9 ? cross(y, [0, 0, 1]) : cross([0, 1, 0], y)), z = cross(x, y);
      const P = (r, i) => add(add(add(at, y, r[1]), x, cos(i / n * TAU) * r[0]), z, sin(i / n * TAU) * r[0]);
      for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) { const a = rings[k], b = rings[k + 1]; this.quad(P(a, i), P(b, i), P(b, i + 1), P(a, i + 1), b[2], b[3]); }
      return this;
    }
    box(at, size, col, up = [0, 1, 0], glow = 0) {
      const y = nrm(up), x = nrm(abs(y[1]) > 0.9 ? cross(y, [0, 0, 1]) : cross([0, 1, 0], y)), z = cross(x, y), h = mul(size, 0.5);
      const c = (i, j, k) => add(add(add(at, x, i * h[0]), y, j * h[1]), z, k * h[2]);
      for (const [a, b, d, e] of [[[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], [[-1, -1, 1], [-1, -1, -1], [1, -1, -1], [1, -1, 1]], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]]) this.quad(c(...a), c(...b), c(...d), c(...e), col, glow);
      return this;
    }
    done() { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.v), gl.STATIC_DRAW); return { b, n: this.v.length / 10 }; }
  }
  const ball = (depth) => {
    const t = (1 + sqrt(5)) / 2, P = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(nrm);
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const seen = {}, half = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; return seen[k] ??= P.push(nrm(add(P[a], P[b]))) - 1; };
    while (depth--) F = F.flatMap(([a, b, c]) => { const x = half(a, b), y = half(b, c), z = half(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; });
    return [P, F];
  };

  const C = { amber: rgb(0xffc857), hot: rgb(0xff7a1f), iron: rgb(0x3a3f3d), cream: rgb(0xf3efe2), red: rgb(0xc8432b), white: rgb(0xffffff) };

  const lantern = () => {
    const s = new Shape();
    s.lathe([[0, -1, C.iron], [0.62, -1, C.iron], [0.66, -0.84, C.iron], [0.42, -0.72, C.iron]], 12);
    s.lathe([[0.4, -0.72, C.amber, 1], [0.54, -0.35, C.amber, 1], [0.54, 0.2, C.amber, 1], [0.36, 0.55, C.amber, 1]], 12);
    s.lathe([[0.36, 0.55, C.iron], [0.62, 0.55, C.iron], [0.5, 0.72, C.iron], [0.2, 0.9, C.iron], [0.2, 1.02, C.iron], [0, 1.08, C.iron]], 12);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s.box([cos(a) * 0.6, -0.12, sin(a) * 0.6], [0.05, 1.4, 0.05], C.iron); }
    for (const y of [-0.38, 0.18]) for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, d = [-sin(a), 0, cos(a)]; s.box([cos(a) * 0.6, y, sin(a) * 0.6], [0.035, 0.23, 0.035], C.iron, d); }
    for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * PI, d = [-sin(a), cos(a), 0]; s.box([cos(a) * 0.62, 0.62 + sin(a) * 0.85, 0], [0.045, 0.2, 0.045], C.iron, d); }
    return s.done();
  };
  const rocket = () => {
    const s = new Shape(), z = [0, 0, 1];
    s.lathe([[0.1, -0.52, C.iron], [0.15, -0.42, C.iron], [0.2, -0.2, C.cream], [0.21, 0.05, C.cream], [0.19, 0.24, C.cream], [0.12, 0.45, C.red], [0, 0.66, C.red]], 12, [0, 0, 0], z);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI / 2, u = [cos(a), sin(a), 0], A = add(mul(u, 0.17), z, -0.05), B = add(mul(u, 0.17), z, -0.42), D = add(mul(u, 0.42), z, -0.62), E = add(mul(u, 0.4), z, -0.4), w = mul([-sin(a), cos(a), 0], 0.02); for (const k of [1, -1]) s.quad(add(A, w, k), add(B, w, k), add(D, w, k), add(E, w, k), C.red); }
    s.lathe([[0.085, 0, C.iron], [0.085, 0.03, C.iron], [0, 0.03, C.amber, 0.9]], 10, [0, 0.185, 0.1], [0, 1, 0]);
    return s.done();
  };
  const flame = () => new Shape().lathe([[0.02, 0, C.amber, 1], [0.1, -0.12, C.amber, 1], [0.05, -0.4, C.hot, 1], [0, -0.75, C.hot, 1]], 8, [0, 0, -0.5], [0, 0, 1]).done();

  // Skyfall: a planet in pieces, with its hot middle showing
  const skyfall = () => {
    const s = new Shape(), [P, F] = ball(3), n = 13, sd = [];
    for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, r = sqrt(1 - y * y), a = i * 2.4; sd.push([cos(a) * r, y, sin(a) * r]); }
    const out = sd.map((_, i) => [0.16, 0.24, 0.5, 0.18, 0.36, 0.8, 0.22, 0.44, 0.17, 0.6, 0.26, 0.5, 0.2][i]), rad = P.map((p) => 1.02 + noise(p, 3.1) * 0.16);
    const mine = F.map((f) => { const m = nrm(add(add(P[f[0]], P[f[1]]), P[f[2]])), w = add(m, [noise(m, 4) - 0.5, noise(m, 4.7) - 0.5, noise(m, 5.3) - 0.5], 0.5); let b = 0, bd = -9; sd.forEach((q, i) => { const d = dot(q, w); if (d > bd) { bd = d; b = i; } }); return b; });
    const edge = new Map(); F.forEach((f, i) => { for (let k = 0; k < 3; k++) edge.set(f[k] + '_' + f[(k + 1) % 3], mine[i]); });
    const sand = rgb(0xd98a4a), rust = rgb(0xa4532e), moss = rgb(0x6f8a4a), rock = rgb(0x5b3a31);
    F.forEach((f, i) => {
      const o = mul(sd[mine[i]], out[mine[i]]), T = f.map((k) => add(o, P[k], rad[k])), B = f.map((k) => add(o, P[k], 0.66)), h = noise(P[f[0]], 2.3);
      s.tri(...T, h > 0.56 ? moss : h > 0.4 ? sand : rust).tri(B[0], B[2], B[1], C.hot, 0.55);
      for (let k = 0; k < 3; k++) { const j = (k + 1) % 3; if (edge.get(f[j] + '_' + f[k]) !== mine[i]) { const m1 = mix3(T[k], B[k], 0.6), m2 = mix3(T[j], B[j], 0.6); s.quad(T[k], m1, m2, T[j], rock).quad(m1, B[k], B[j], m2, C.hot, 0.35); } }
      if (rnd() < 0.05) { const m = mul(add(add(T[0], T[1]), T[2]), 1 / 3), u = P[f[0]], t = 0.05 + rnd() * 0.07; s.box(add(m, u, t / 2), [0.032, t, 0.032], C.cream, u); s.box(add(m, u, t * 0.7), [0.036, t * 0.22, 0.036], C.amber, u, 1); }
    });
    return s.done();
  };
  const core = () => { const s = new Shape(), [P, F] = ball(2); for (const f of F) s.tri(...f.map((k) => mul(P[k], 0.6)), noise(P[f[0]], 5) > 0.5 ? C.amber : C.hot, 1); return s.done(); };

  // Galactic Overrun: an ice planet with rings, a big ship and two groups of fighters
  const ice = () => {
    const s = new Shape(), [P, F] = ball(3), a = rgb(0xdcebf0), b = rgb(0x86b3c9), c = rgb(0x3f6f8f);
    for (const f of F) { const h = noise(P[f[0]], 2.6) + noise(P[f[1]], 6) * 0.3; s.tri(...f.map((k) => mul(P[k], 0.98 + noise(P[k], 4) * 0.08)), h > 0.78 ? a : h > 0.55 ? b : c); }
    const tilt = [0.32, 1, 0.12], y = nrm(tilt), x = nrm(cross([0, 0, 1], y)), z = cross(x, y), R = (r, i) => add(mul(x, cos(i / 80 * TAU) * r), z, sin(i / 80 * TAU) * r);
    for (const [r1, r2, col] of [[1.42, 1.52, 0x8d7a5c], [1.56, 1.78, 0xd9c08a], [1.8, 1.84, 0x7f8f92], [1.9, 2.06, 0xa9b4a8]]) for (let i = 0; i < 80; i++) s.quad(R(r1, i), R(r2, i), R(r2, i + 1), R(r1, i + 1), mul(rgb(col), 0.75 + hash(i, r1, 1) * 0.4));
    return s.done();
  };
  const cruiser = () => {
    const s = new Shape(), g = rgb(0x8f9aa0), d = rgb(0x5c676d), A = [0, 0, 1], L = [-0.34, 0, -0.6], Rr = [0.34, 0, -0.6], U = [0, 0.14, -0.6], D = [0, -0.1, -0.6];
    s.tri(A, L, U, g).tri(A, U, Rr, g).tri(A, D, L, d).tri(A, Rr, D, d).tri(L, D, U, d).tri(U, D, Rr, d).box([0, 0.17, -0.42], [0.16, 0.12, 0.16], g).box([0, 0.25, -0.44], [0.26, 0.05, 0.09], g);
    for (const e of [-0.17, 0, 0.17]) s.box([e, 0, -0.62], [0.09, 0.06, 0.05], rgb(0x6fd0ff), [0, 1, 0], 1);
    for (let i = 0; i < 26; i++) { const t = i / 26, k = i & 1 ? 1 : -1; s.box([k * 0.33 * t, 0.012, 0.95 - t * 1.5], [0.014, 0.014, 0.02], C.amber, [0, 1, 0], 1); }
    return s.done();
  };
  const fighter = (col) => { const s = new Shape(), A = [0, 0, 0.13], b = rgb(0xc9d2d4); s.tri(A, [-0.035, 0, -0.08], [0, 0.04, -0.08], b).tri(A, [0, 0.04, -0.08], [0.035, 0, -0.08], b).tri(A, [0.035, 0, -0.08], [-0.035, 0, -0.08], b); for (const k of [-1, 1]) s.tri([k * 0.02, 0.01, 0.02], [k * 0.14, 0, -0.1], [k * 0.02, 0.01, -0.08], col); return s.box([0, 0.012, -0.085], [0.03, 0.02, 0.02], col, [0, 1, 0], 1).done(); };
  const shot = (col) => new Shape().box([0, 0, 0], [0.012, 0.012, 0.22], col, [0, 1, 0], 1).done();

  // Drakvarn: a floating land with mountains, a castle, a village and a giant behind the hills
  const land = () => {
    const s = new Shape(), N = 56, K = 20, peaks = [[-0.45, -0.75, 1.05, 0.5], [0.35, -0.85, 1.35, 0.55], [0.95, -0.35, 0.75, 0.42], [-1.0, -0.2, 0.6, 0.4]];
    const H = (x, z) => { let h = noise([x + 9, 1, z + 5], 2.2) * 0.12 + noise([x, 3, z], 6) * 0.05; for (const [a, b, t, w] of peaks) { const d = sqrt((x - a) ** 2 + (z - b) ** 2) / w; if (d < 1) h += (1 - d) ** 1.25 * t * (0.82 + noise([x, 7, z], 5) * 0.36); } return h - 0.1; };
    const rim = (i) => 1.5 + noise([cos(i / N * TAU) * 1.7 + 5, 2, sin(i / N * TAU) * 1.7 + 5], 1.6) * 0.42, P = (k, i) => { i %= N; const r = k / K * rim(i), x = cos(i / N * TAU) * r, z = sin(i / N * TAU) * r; return [x, H(x, z), z]; };
    const grass = rgb(0x6d9a4c), dark = rgb(0x47743d), rock = rgb(0x7b7f7c), snow = rgb(0xf1f5f5), earth = rgb(0x5a4334);
    const paint = (a, b, c) => { const y = (a[1] + b[1] + c[1]) / 3, n = nrm(cross(sub(b, a), sub(c, a))); return y > 0.52 ? snow : y > 0.22 || abs(n[1]) < 0.6 ? rock : hash(floor(a[0] * 5), 1, floor(a[2] * 5)) > 0.5 ? grass : dark; };
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const a = P(k, i), b = P(k + 1, i), c = P(k + 1, i + 1), d = P(k, i + 1); s.tri(a, c, b, paint(a, c, b)); if (k) s.tri(a, d, c, paint(a, d, c)); }
    const U = (k, i) => { i %= N; const t = k / 6, r = rim(i) * (1 - t) ** 0.75; const p = P(K, i); return k === 0 ? p : [cos(i / N * TAU) * r, p[1] - t * 1.5 - noise([i % 8, k, 3], 1.3) * 0.22, sin(i / N * TAU) * r]; };
    for (let k = 0; k < 6; k++) for (let i = 0; i < N; i++) s.quad(U(k, i), U(k, i + 1), U(k + 1, i + 1), U(k + 1, i), k < 1 ? earth : mul(rock, 0.55 + hash(i, k, 2) * 0.3));
    const wall = rgb(0xb9b2a2), roof = rgb(0xa8402c), cx = 0.1, cz = 0.18, cy = H(cx, cz);
    const tower = (x, z, r, h) => { s.lathe([[r, -0.1, wall], [r, h, wall], [r * 1.25, h, wall], [r * 1.25, h + r * 0.7, wall], [r * 1.35, h + r * 0.7, roof], [0, h + r * 3.4, roof]], 9, [x, cy, z]); s.box([x, cy + h * 0.72, z + r], [0.03, 0.05, 0.02], C.amber, [0, 1, 0], 1); };
    for (const [a, b] of [[-0.3, -0.24], [0.3, -0.24], [0.3, 0.24], [-0.3, 0.24]]) tower(cx + a, cz + b, 0.075, 0.27);
    tower(cx, cz - 0.06, 0.12, 0.5); tower(cx + 0.13, cz - 0.12, 0.06, 0.62);
    for (const [a, b, w, d] of [[0, -0.24, 0.6, 0.05], [0, 0.24, 0.6, 0.05], [0.3, 0, 0.05, 0.48], [-0.3, 0, 0.05, 0.48]]) s.box([cx + a, cy + 0.06, cz + b], [d, 0.3, w], wall);
    s.box([cx, cy + 0.03, cz + 0.262], [0.02, 0.16, 0.1], rgb(0x3b2a1e));
    for (let i = 0; i < 150; i++) { const a = rnd() * TAU, r = sqrt(rnd()) * 1.45, x = cos(a) * r, z = sin(a) * r, y = H(x, z); if (y > 0.2 || (abs(x - cx) < 0.45 && z > cz - 0.4) || r > rim(a / TAU * N | 0) - 0.12) continue; const h = 0.1 + rnd() * 0.1; s.lathe([[0.045, 0.02, dark], [0, h, mul(dark, 0.8 + rnd() * 0.5)]], 6, [x, y, z]); }
    for (const [x, z] of [[-0.62, 0.42], [-0.78, 0.55], [-0.58, 0.64], [-0.8, 0.3], [0.68, 0.72], [0.82, 0.55], [0.6, 0.9]]) { const y = H(x, z); s.box([x, y + 0.04, z], [0.1, 0.1, 0.12], wall); s.lathe([[0.11, 0.085, roof], [0, 0.19, roof]], 4, [x, y, z]); s.box([x, y + 0.045, z + 0.052], [0.03, 0.035, 0.02], C.amber, [0, 1, 0], 1); }
    return s.done();
  };

  // ---- paint programs
  const make = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u, a: (n) => gl.getAttribLocation(p, n) }; };
  const solid = make(`attribute vec3 P,N,K;attribute float G;uniform mat4 M,V;varying vec3 w,n,k;varying float g;void main(){vec4 q=M*vec4(P,1.);w=q.xyz;n=mat3(M)*N;k=K;g=G;gl_Position=V*q;}`,
    `precision highp float;varying vec3 w,n,k;varying float g;uniform vec3 E,L;uniform float I;void main(){vec3 N=normalize(n),v=normalize(E-w),l=L-w;if(dot(N,v)<0.)N=-N;float d=length(l);l/=d;
    float a=max(dot(N,l),0.)*I/(1.+.018*d*d),s=max(dot(N,normalize(vec3(-.4,.8,.5))),0.);
    vec3 c=k*(vec3(1.,.72,.38)*a*2.1+vec3(.55,.72,.8)*s*.62+vec3(.05,.085,.09)*(1.4+N.y));c+=vec3(.25,.5,.52)*pow(1.-max(dot(N,v),0.),3.)*.22;c=mix(c,k*1.7,g);
    c=c/(1.+c*.38);gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`);
  const dots = make(`attribute vec4 Q;attribute vec4 K;uniform mat4 V;uniform float H;varying vec4 k;void main(){gl_Position=V*vec4(Q.xyz,1.);gl_PointSize=Q.w<0.?-Q.w:Q.w*H/gl_Position.w;k=K;}`,
    `precision mediump float;varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.,a=pow(max(1.-d,0.),k.a);gl_FragColor=vec4(k.rgb*a,0.);}`);

  const M = { lantern: lantern(), rocket: rocket(), flame: flame(), skyfall: skyfall(), core: core(), ice: ice(), cruiser: cruiser(), f1: fighter(rgb(0x3f9be0)), f2: fighter(rgb(0xe2542f)), s1: shot(rgb(0x7fd4ff)), s2: shot(rgb(0xff6a3c)), land: land() };
  const place = { lantern: [0, 0, 0], skyfall: [4.6, 2.3, -6.5], space: [-5.5, 3.4, -11], drakvarn: [3.4, -3.3, -5] };
  const stars = []; for (let i = 0; i < 700; i++) { const y = rnd() * 2 - 1, a = rnd() * TAU, r = sqrt(1 - y * y), b = 0.25 + rnd() ** 3 * 0.75; stars.push(cos(a) * r * 60, y * 60, sin(a) * r * 60 - 6, -(1.4 + rnd() * 2.2), b, b * (0.86 + rnd() * 0.14), b * (0.7 + rnd() * 0.3), 0.8); }
  const starBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, starBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(stars), gl.STATIC_DRAW); const glowBuf = gl.createBuffer();

  // ---- the camera flies from stop to stop
  const views = {
    lantern: { at: [0, 0.05, 0], from: [0.25, 0.12, 1], far: 5.6 },
    skyfall: { at: place.skyfall, from: [-0.55, 0.22, 1], far: 6.6 },
    space: { at: place.space, from: [0.75, 0.38, 1], far: 7.6 },
    drakvarn: { at: add(place.drakvarn, [0, -0.1, 0]), from: [-0.35, 0.48, 1], far: 6.4 },
    all: { at: [0.4, -1.9, -4], from: [0.05, 0.1, 1], far: 15.5 },
  };
  let W = 1, Hh = 1, wide = true, stops = [], end = 1e9;
  const size = () => {
    W = cv.clientWidth; Hh = cv.clientHeight; const d = min(devicePixelRatio || 1, 1.6, sqrt(2.6e6 / max(1, W * Hh))); cv.width = W * d; cv.height = Hh * d; wide = W > 860;
    stops = [...document.querySelectorAll('[data-view]')].map((e) => { const r = e.getBoundingClientRect(); return { v: e.dataset.view, y: r.top + scrollY + r.height / 2, h: r.height }; });
    const o = document.querySelector(".solid"); end = o ? o.getBoundingClientRect().top + scrollY : 1e9; wake();
  };
  let cam = null, spin = {}, push = {}, focus = [0, 0, 0], rp = [1.8, 0.3, 1.2], rv = [0, 0, 1], now = 0, last = 0, going = false;
  const goal = () => {
    const y = scrollY + Hh / 2; if (!stops.length) return { ...views.lantern, side: 0, v: 'lantern' };
    let i = 0; while (i + 1 < stops.length && stops[i + 1].y < y) i++;
    const a = stops[i], b = stops[min(i + 1, stops.length - 1)], t0 = b.y > a.y ? min(1, max(0, (y - a.y) / (b.y - a.y))) : 0, t = min(1, max(0, (t0 - 0.28) / 0.44)), k = t * t * (3 - 2 * t), A = views[a.v], B = views[b.v];
    return { at: mix3(A.at, B.at, k), from: mix3(nrm(A.from), nrm(B.from), k), far: mix(A.far, B.far, k) + (a === b ? 0 : sin(k * PI) * 1.2), side: mix(a.v === 'all' ? 0 : 1, b.v === 'all' ? 0 : 1, k), v: k < 0.5 ? a.v : b.v };
  };
  const attr = (pr, list, stride) => { for (const [n, c, o] of list) { const l = pr.a(n); if (l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, stride * 4, o * 4); } };
  const draw = (m, x) => { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); attr(solid, [['P', 3, 0], ['N', 3, 3], ['K', 3, 6], ['G', 1, 9]], 10); gl.uniformMatrix4fv(solid.u.M, false, x); gl.drawArrays(gl.TRIANGLES, 0, m.n); };

  const frame = (ms) => {
    going = false; const dt = min(0.05, (ms - last) / 1000 || 0.016); last = ms; const still = window.lrStill; if (!still) now += dt;
    const g = goal(), e = cam && !still ? 1 - exp(-dt * 5) : 1; if (!cam) cam = g; cam = { at: mix3(cam.at, g.at, e), from: mix3(cam.from, g.from, e), far: mix(cam.far, g.far, e), side: mix(cam.side, g.side, e), v: g.v };
    const asp = W / Hh, fov = wide ? 0.62 : 0.62 * max(1, 0.95 / asp) , dir = nrm(cam.from), eye = add(cam.at, dir, cam.far), z = dir, x = nrm(cross([0, 1, 0], z)), y = cross(z, x), f = 1 / Math.tan(fov / 2), nr = 0.1, fr = 90;
    const ox = wide ? cam.side * 0.46 : 0, oy = wide ? 0 : cam.side * (Hh > 500 ? 0.42 : 0.04);   // the world stands beside the words, on a phone above them
    const pr = [f / asp, 0, 0, 0, 0, f, 0, 0, -ox, -oy, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0];
    const V = mm(pr, [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
    for (const k in push) { spin[k] = (spin[k] || 0) + push[k] * dt; push[k] *= exp(-dt * 1.6); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // stars
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(dots.p); gl.uniformMatrix4fv(dots.u.V, false, V); gl.uniform1f(dots.u.H, cv.height); gl.bindBuffer(gl.ARRAY_BUFFER, starBuf); attr(dots, [['Q', 4, 0], ['K', 4, 4]], 8); gl.drawArrays(gl.POINTS, 0, stars.length / 8);
    // shapes
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(solid.p); gl.uniformMatrix4fv(solid.u.V, false, V); gl.uniform3fv(solid.u.E, eye); gl.uniform3fv(solid.u.L, place.lantern);
    const flick = 1 + (noise([now * 3, 0, 0]) - 0.5) * 0.22, S = (k) => spin[k] || 0; gl.uniform1f(solid.u.I, 1.5 * flick);
    draw(M.lantern, turn([0, sin(now * 0.7) * 0.05, 0], now * 0.12 + S('lantern'), sin(now * 0.5) * 0.05));
    const ps = place.skyfall, pi = place.space, pd = place.drakvarn;
    gl.uniform3fv(solid.u.L, add(ps, [-3, 2.4, 4])); draw(M.skyfall, turn(ps, now * 0.09 + S('skyfall'), 0.12)); draw(M.core, turn(ps, -now * 0.2, 0, 1 + sin(now * 1.7) * 0.03));
    gl.uniform3fv(solid.u.L, add(pi, [3.4, 2.5, 4])); draw(M.ice, turn(pi, now * 0.07 + S('space'), 0.2, 0.95));
    const orbit = (t, r, h, w) => add(pi, [cos(t) * r, sin(t * 1.3 + w) * h, sin(t) * r]);
    { const t = now * 0.05 + 0.9 + S('space') * 0.5, p = orbit(t, 2.15, 0.35, 0), q = orbit(t + 0.02, 2.15, 0.35, 0); draw(M.cruiser, aim(p, sub(q, p), 0.62)); }
    for (let i = 0; i < 8; i++) { const w = i * 0.8, t = now * (0.42 + (i % 3) * 0.05) + w + S('space'), r = 1.75 + (i % 4) * 0.16, p = orbit(t, r, 0.75, w), q = orbit(t + 0.03, r, 0.75, w), d = nrm(sub(q, p)), a = i % 2; draw(a ? M.f2 : M.f1, aim(p, d, 1, nrm([sin(now + i), 2, cos(now + i)]))); const u = (now * 1.7 + i * 0.37) % 1; if ((floor(now * 1.7 + i * 0.37) + i) % 3 === 0) draw(a ? M.s2 : M.s1, aim(add(p, d, 0.2 + u * 1.3), d)); }
    gl.uniform3fv(solid.u.L, add(pd, [-2.6, 3.2, 3.6])); draw(M.land, turn(add(pd, [0, sin(now * 0.6) * 0.05, 0]), sin(now * 0.12) * 0.35 + S('drakvarn')));
    // the rocket circles whatever we look at
    focus = mix3(focus, views[cam.v].at, still ? 1 : 1 - exp(-dt * 1.7)); const rr = { lantern: 1.5, skyfall: 2.15, space: 2.7, drakvarn: 2.2, all: 5 }[cam.v], rt = now * (cam.v === 'all' ? 0.45 : 0.8) + 0.9, want = add(focus, [cos(rt) * rr, sin(rt * 1.4) * 0.5 + 0.25, sin(rt) * rr * 0.9]), sx = dot(sub(want, focus), x), lim = -rr * (wide && cam.v !== "all" ? 0.55 : 2), goalp = add(sx < lim ? add(want, x, lim - sx) : want, y, wide && cam.v !== "all" ? max(0, 0.15 - sx / rr) * 1.7 : 0), np = still ? goalp : mix3(rp, goalp, 1 - exp(-dt * 4)), mv = still ? [-sin(rt), 0.2, cos(rt)] : sub(np, rp); if (len(mv) > 1e-4) rv = nrm(mix3(rv, nrm(mv), still ? 1 : 1 - exp(-dt * 8))); rp = np;
    gl.uniform3fv(solid.u.L, add(focus, [0, 0.4, 1])); const rs = cam.v === 'all' ? 1 : 0.62, rm = aim(rp, rv, rs); draw(M.rocket, rm); draw(M.flame, mm(rm, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0.8 + hash(floor(now * 24), 1, 2) * 0.5, 0, 0, 0, -0.1, 1]));
    // light around lamps and engines
    const back = add(rp, rv, -0.5 * rs), gs = [0, 0, 0, 3.9 * flick, 0.5, 0.27, 0.08, 2.2, 0, 0, 0, 1.5 * f, 0.42, 0.26, 0.1, 1.8, ...ps, 4.2, 0.3, 0.1, 0.02, 2.4, ...back, 0.9 * rs * f, 0.8, 0.4, 0.12, 2.2];
    gl.depthMask(false); gl.enable(gl.BLEND); gl.useProgram(dots.p); gl.bindBuffer(gl.ARRAY_BUFFER, glowBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(gs), gl.DYNAMIC_DRAW); attr(dots, [['Q', 4, 0], ['K', 4, 4]], 8); gl.drawArrays(gl.POINTS, 0, gs.length / 8); gl.depthMask(true);
    if (!still) wake();
  };
  const wake = () => { if (!going && !document.hidden && scrollY < end) { going = true; requestAnimationFrame(frame); } };

  // turn a world by hand: drag on its empty place
  for (const el of document.querySelectorAll('[data-spin]')) {
    let px = null, pt = 0; const k = el.dataset.spin;
    el.addEventListener('pointerdown', (e) => { px = e.clientX; pt = e.timeStamp; push[k] = 0; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => { if (px === null) return; const d = (e.clientX - px) * 0.008; spin[k] = (spin[k] || 0) + d; push[k] = max(-6, min(6, d / max(0.008, (e.timeStamp - pt) / 1000))); px = e.clientX; pt = e.timeStamp; wake(); });
    for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { px = null; });
  }
  addEventListener('resize', size); addEventListener('load', size); addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); }); calm.addEventListener('change', wake); addEventListener("lr-still", () => { last = performance.now(); wake(); });
  if (window.ResizeObserver) new ResizeObserver(size).observe(document.body);
  cv.addEventListener('webglcontextlost', () => { document.documentElement.classList.add('flat'); cv.remove(); });
  size();
})();
