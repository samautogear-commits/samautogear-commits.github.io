// Building parts for the toys: round shapes, bodies, wheels, sparks
import * as T from './three.module.js';
export { T };
export const { sin, cos, PI, min, max, abs, floor, sqrt, random } = Math, TAU = PI * 2;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const hump = (a, d = 1, s = 0) => (a > s && a < s + d ? sin(PI * (a - s) / d) : 0);      // up and down once
export const hold = (a, up, stay, down) => smooth(a / up) * (1 - smooth((a - up - stay) / down));  // up, stay, down
const mats = new Map(), mood = (c) => { const k = new T.Color(c), h = {}; k.getHSL(h); return k.setHSL(h.h, h.s * .5, h.l * .52); }; // night takes the candy out of every color
export const M = (c, r = .55, m = 0, x = null) => { const k = [c, r, m, x && JSON.stringify(x)].join(); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: mood(c), roughness: r, metalness: m, ...x })); return mats.get(k); };
export const glow = (c, i = 1.6) => new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(.2), emissive: new T.Color(c).multiplyScalar(.42), emissiveIntensity: i, roughness: .6, toneMapped: false, userData: { glow: c } }); // stays a strong color, never turns white
export const glass = (c = '#cfe8ff', o = .28) => new T.MeshStandardMaterial({ color: c, roughness: .06, metalness: .1, transparent: true, opacity: o, depthWrite: false });
export const light = (c, o = .5) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
let soft; export const halo = (c, s = 1, o = .7, x = 0, y = 0, z = 0) => { // a soft glow in the air
  if (!soft) { const k = document.createElement('canvas'); k.width = k.height = 128; const q = k.getContext('2d'), g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.12, '#ffffffb0'); g.addColorStop(.4, '#ffffff30'); g.addColorStop(1, '#fff0'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); soft = new T.CanvasTexture(k); }
  const m = new T.Sprite(new T.SpriteMaterial({ map: soft, color: c, opacity: o, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.position.set(x, y, z); m.scale.setScalar(s); return m; };
export const G = (...k) => { const g = new T.Group(); for (const x of k) if (x) g.add(x); return g; };
export const at = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); if (s !== 1) Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); return o; };
export const me = (geo, mat, ...p) => { const m = new T.Mesh(geo, typeof mat === 'string' ? M(mat) : mat); m.castShadow = !m.material.transparent; m.receiveShadow = !m.material.transparent; return at(m, ...p); };
export const sph = (r, mat, ...p) => { const m = me(new T.SphereGeometry(r, 36, 24), mat, ...p); if (m.material.userData.glow) m.add(halo(m.material.userData.glow, r * 7, .5)); return m; }; // a shining ball lights the air around it
export const cyl = (a, b, h, mat, ...p) => me(new T.CylinderGeometry(a, b, h, 40), mat, ...p);
export const cap = (r, l, mat, ...p) => me(new T.CapsuleGeometry(r, l, 10, 24), mat, ...p);
export const tor = (R, r, mat, ...p) => me(new T.TorusGeometry(R, r, 18, 56), mat, ...p);
export const cone = (r, h, mat, ...p) => me(new T.ConeGeometry(r, h, 32), mat, ...p);
export const lathe = (pts, mat, ...p) => me(new T.LatheGeometry(new T.SplineCurve(pts.map((q) => new T.Vector2(...q))).getPoints(pts.length * 8), 56), mat, ...p);
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const tube = (pts, r, mat, n = 40) => me(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => V(...q))), n, r, 14), mat);
export const rb = (w, h, d, r, mat, ...p) => { // a box with truly round edges
  r = min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001); const g = new T.BoxGeometry(1, 1, 1, 10, 10, 10), q = g.attributes.position, n = g.attributes.normal, half = [w / 2, h / 2, d / 2], v = [0, 0, 0], e = [0, 0, 0];
  for (let i = 0; i < q.count; i++) {
    [q.getX(i), q.getY(i), q.getZ(i)].forEach((t, k) => { const a = abs(t), s = t < 0 ? -1 : 1, f = half[k] - r; if (a <= .1001) { v[k] = f * t / .1; e[k] = 0; } else { v[k] = f * s; e[k] = s * Math.tan((a - .1) / .4 * PI / 4); } });
    const l = Math.hypot(...e) || 1; q.setXYZ(i, v[0] + e[0] / l * r, v[1] + e[1] / l * r, v[2] + e[2] / l * r); n.setXYZ(i, e[0] / l, e[1] / l, e[2] / l);
  }
  return me(g, mat, ...p);
};
// soft lumps: rocks, hills, clouds. The surface comes from a few waves, so there is no seam.
export const blob = (r, seed, amt, mat, ...p) => {
  const g = new T.SphereGeometry(r, 56, 40), q = g.attributes.position, n = g.attributes.normal, w = [];
  for (let i = 0; i < 9; i++) { const h = (k) => { const s = sin(seed * 12.9898 + i * 78.233 + k * 37.719) * 43758.5453; return s - floor(s); }; const f = 1.5 + i * .75; w.push([(h(1) - .5) * 2 * f, (h(2) - .5) * 2 * f, (h(3) - .5) * 2 * f, h(4) * TAU, 1 / (1 + i * .55)]); }
  const at3 = (d) => { let s = 0; for (const c of w) s += sin(d.x * c[0] + d.y * c[1] + d.z * c[2] + c[3]) * c[4]; return d.clone().multiplyScalar(r * (1 + s * amt * .4)); };
  const d = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0);
  for (let i = 0; i < q.count; i++) {
    d.set(q.getX(i), q.getY(i), q.getZ(i)).normalize(); const c = at3(d); q.setXYZ(i, c.x, c.y, c.z);
    a.set(abs(d.y) < .9 ? 0 : 1, abs(d.y) < .9 ? 1 : 0, 0).cross(d).normalize(); b.copy(d).cross(a);
    const u = at3(d.clone().addScaledVector(a, .02).normalize()).sub(c), v2 = at3(d.clone().addScaledVector(b, .02).normalize()).sub(c), m = u.cross(v2).normalize(); n.setXYZ(i, m.x, m.y, m.z);
  }
  return me(g, mat, ...p);
};
export const ext = (pts, depth, bevel, mat, ...p) => { const s = new T.Shape(); s.setFromPoints(new T.SplineCurve(pts.map((q) => new T.Vector2(...q))).getPoints(pts.length * 6)); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 24 }); g.translate(0, 0, -depth / 2); return me(g, mat, ...p); };
// the round ground every toy stands on
let stones = 0; export const base = (top, side = '#6b5640', r = 2.05) => { // a piece of broken ground that floats in the dark
  const s = ++stones, n = 96, pr = [[0, 0], [.35, 0], [.7, 0], [.93, 0], [1, -.03], [.985, -.13], [.86, -.3], [.66, -.52], [.4, -.82], [.16, -1.08], [0, -1.16]], pos = [], ix = [], col = [], a = new T.Color(top), b = new T.Color(side), t = {};
  a.getHSL(t); a.setHSL(t.h, t.s * .3, .075 + t.l * .07); b.getHSL(t); b.setHSL(t.h, t.s * .25, .09);
  for (let i = 0; i < pr.length; i++) for (let j = 0; j <= n; j++) {
    const w = j / n * TAU, [q, y] = pr[i], deep = clamp(-y * 4), e = 1 + (sin(w * 3 + s) * .035 + sin(w * 7 + s * 2.3) * .025 + sin(w * 13 + s * 5) * .018 + sin(w * 23 + s) * .01) * smooth((q - .5) * 3 + deep) + deep * (abs(sin(w * 4.5 + s + i * .5)) - .5) * .16, d = deep * (sin(w * 9 + i * 1.9 + s) * .05 + sin(w * 17 - i * 2.7) * .03);
    pos.push(cos(w) * r * q * e, y * r * .55 * (1 + deep * sin(w * 5 + s) * .22) + d, -sin(w) * r * q * e); const c = y < -.02 ? b : a, k = y < -.02 ? .75 + .5 * abs(sin(w * 11 + i * 2)) : 1 - .35 * smooth((q - .55) * 2.4); col.push(c.r * k, c.g * k, c.b * k);
    if (i && j) { const m = i * (n + 1) + j; ix.push(m - n - 2, m - 1, m, m - n - 2, m, m - n - 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  return G(me(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: .15 })));
};

export const sea = (c = '#2d7f96', r = 2.05) => {
  const g = new T.CircleGeometry(r, 72, 0, TAU), rings = 26, seg = 72, pos = [], ix = []; pos.push(0, 0, 0);
  for (let i = 1; i <= rings; i++) for (let j = 0; j < seg; j++) pos.push(cos(j / seg * TAU) * r * i / rings, 0, sin(j / seg * TAU) * r * i / rings);
  for (let j = 0; j < seg; j++) ix.push(0, 1 + (j + 1) % seg, 1 + j);
  for (let i = 1; i < rings; i++) for (let j = 0; j < seg; j++) { const a = 1 + (i - 1) * seg + j, b = 1 + (i - 1) * seg + (j + 1) % seg; ix.push(a, b, a + seg, b, b + seg, a + seg); }
  g.dispose(); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setIndex(ix); q.computeVertexNormals();
  const m = me(q, new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(.16), roughness: .14, metalness: .35 })); m.castShadow = false; const h = (x, z, t) => (sin(x * 2.3 + t * 1.6) * .06 + sin(z * 2.9 - t * 1.2 + x) * .05 + sin((x + z) * 5 + t * 2.4) * .015) * smooth((r - Math.hypot(x, z)) * 3);
  const o = G(m, lathe([[0, -.55], [r * .62, -.52], [r * .95, -.32], [r, -.02]], new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(.1), roughness: .3 }))); o.h = h;
  o.wave = (t) => { const p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i), t)); p.needsUpdate = true; q.computeVertexNormals(); };
  return o;
};
export const tree = (c = '#4f8f3a', s = 1, x = 0, z = 0, y = 0) => at(G(cyl(.05, .08, .5, '#6b4a30', 0, .22), blob(.34, x * 7 + z * 3 + 1, .16, c, 0, .68), blob(.22, z * 5 + x + 2, .16, c, .2, .52, .08)), x, y, z, 0, x * 3, 0, s);
export const pine = (c = '#2f6a45', s = 1, x = 0, z = 0) => at(G(cyl(.05, .07, .3, '#5b4030', 0, .12), ...[0, 1, 2].map((i) => lathe([[.36 - i * .09, 0], [.34 - i * .09, .03], [.12 - i * .03, .28], [0, .44]], c, 0, .22 + i * .24))), x, 0, z, 0, 0, 0, s);
// a wheel that stands up and rolls along x
export const wheel = (r = .4, w = .16, rim = '#c9ccd2', spokes = 9) => {
  const o = G(tor(r - w * .5, w * .5, M('#1b1b1e', .9)), tor(r - w * .95, w * .16, M(rim, .3, .8)), cyl(w * .32, w * .32, w * 1.1, M(rim, .3, .8), 0, 0, 0, PI / 2));
  const kn = new T.InstancedMesh(new T.CapsuleGeometry(w * .11, w * .74, 3, 8).rotateX(PI / 2), M("#1b1b1e", .9), 34), k = new T.Object3D(); for (let i = 0; i < 34; i++) { const a = i / 34 * TAU; at(k, cos(a) * r, sin(a) * r, 0, 0, 0, a + PI / 2); k.updateMatrix(); kn.setMatrixAt(i, k.matrix); } kn.castShadow = true; o.add(kn);
  for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU; o.add(cyl(w * .06, w * .06, r - w * .9, M(rim, .3, .8), cos(a) * (r - w) / 2, sin(a) * (r - w) / 2, 0, 0, 0, a - PI / 2)); }
  return o;
};
// a person in a smooth colored suit. Parts can be turned: head, la, ra, ll, rl
export const man = (c = '#d2432f', c2 = '#f2f2f2', visor = '#1c2430') => {
  const b = M(c, .5), w = M(c2, .45), d = M('#26282d', .6), limb = (r, l, m, m2, end) => { const o = G(cap(r, l, m, 0, -l * .55), G(cap(r * .92, l, m2, 0, -l * .5), sph(r * 1.18, end, 0, -l * 1.12, r * .25))); o.children[1].position.y = -l * 1.22; o.low = o.children[1]; return o; };
  const head = G(sph(.2, w, 0, .19, 0, 0, 0, 0, [1, 1.06, 1.08]), me(new T.SphereGeometry(.188, 32, 20, PI * .14, PI * .72, PI * .3, PI * .34), M(visor, .08, .5), 0, .19, .045), tor(.12, .03, d, 0, .02, 0, PI / 2));
  const o = G(lathe([[0, .0], [.15, .02], [.17, .12], [.15, .26], [.2, .44], [.19, .56], [.09, .64], [0, .65]], b, 0, .72, 0, 0, 0, 0, [1.15, 1, .8]), tor(.165, .028, d, 0, .84, 0, PI / 2, 0, 0, [1.12, .85, 1]), at(head, 0, 1.36), at(limb(.062, .26, b, w, d), .26, 1.24, 0, 0, 0, .16), at(limb(.062, .26, b, w, d), -.26, 1.24, 0, 0, 0, -.16), at(limb(.085, .3, b, b, d), .1, .76), at(limb(.085, .3, b, b, d), -.1, .76));
  [o.torso, o.belt, o.head, o.la, o.ra, o.ll, o.rl] = o.children; return o;
};
export const bike = (c = '#d2432f', rider = null, r = .42) => {
  const dk = M('#26282d', .5, .4), st = M('#b9bdc5', .3, .85), o = G(), f = wheel(r, .15), b = wheel(r, .17); at(f, .78, r); at(b, -.72, r); o.add(f, b); o.f = f; o.b = b;
  o.add(tube([[-.72, r, .09], [-.3, r + .02, .1], [-.05, r + .12, .09]], .035, st), tube([[-.72, r, -.09], [-.3, r + .02, -.1], [-.05, r + .12, -.09]], .035, st), tube([[-.1, r, 0], [.25, r + .02, 0], [.42, r + .55, 0], [-.12, r + .52, 0], [-.1, r, 0]], .035, dk));
  for (const z of [.09, -.09]) o.add(cyl(.028, .035, .86, st, .62, r + .36, z, 0, 0, .4));
  o.add(rb(.36, .3, .24, .09, dk, .08, r + .1), cyl(.1, .1, .26, st, .1, r + .26, 0, 0, 0, -.15), ext([[-.2, -.08], [.14, -.12], [.26, .04], [.1, .15], [-.16, .1], [-.26, 0]], .12, .06, M(c, .3), .2, r + .56), rb(.68, .09, .2, .04, M('#1d1e22', .8), -.3, r + .6, 0, 0, 0, .07), ext([[-.3, 0], [.12, .02], [.2, .1], [-.05, .1], [-.34, .07]], .1, .03, M(c, .3), -.66, r + .58), ext([[-.24, -.04], [.0, .06], [.26, -.03], [.0, .1]], .12, .02, M(c, .3), .82, r * 2 + .1), cap(.03, .52, dk, .44, r + .86, 0, PI / 2), sph(.1, M('#fff4cf', .2, 0, { emissive: '#ffe9a8', emissiveIntensity: .7 }), .6, r + .66, 0, 0, 0, 0, [.7, 1, 1]), tube([[.2, r, .16], [-.1, r - .1, .17], [-.5, r + .12, .17], [-.9, r + .22, .17]], .05, st));
  if (rider) { const m = man(...rider); at(m, -.2, r - .02, 0, 0, PI / 2, 0, .86); m.ll.rotation.x = m.rl.rotation.x = -1.35; m.ll.rotation.z = .25; m.rl.rotation.z = -.25; m.ll.low.rotation.x = m.rl.low.rotation.x = 1.5; m.la.rotation.x = m.ra.rotation.x = -1.05; m.la.low.rotation.x = m.ra.low.rotation.x = -.35; m.torso.rotation.x = .12; o.add(m); o.man = m; }
  o.roll = (d) => { f.rotation.z -= d; b.rotation.z -= d; }; return o;
};
export const car = (c = '#d9503c') => {
  const p = M(c, .25, .1), g = M('#22303c', .08, .4), o = G(ext([[-1, .24], [-.98, .52], [-.62, .6], [.5, .56], [.96, .46], [1, .24], [.5, .2], [-.5, .2]], .66, .1, p), ext([[-.66, .56], [-.5, .86], [.08, .88], [.42, .56]], .5, .1, g), ext([[-.52, .86], [-.4, .93], [0, .93], [.1, .87]], .5, .09, p)); o.w = [];
  for (const x of [-.6, .6]) for (const z of [.42, -.42]) { const w = wheel(.24, .17, '#e8eaee', 6); at(w, x, .24, z); o.add(w); o.w.push(w); }
  for (const z of [.27, -.27]) o.add(sph(.085, glow('#fff1c4', .8), 1.03, .4, z), sph(.06, glow('#ff4a34', .8), -1.06, .44, z)); o.add(cap(.03, .7, M('#d8dbe0', .25, .9), 1.08, .26, 0, PI / 2), cap(.03, .7, M('#d8dbe0', .25, .9), -1.08, .28, 0, PI / 2));
  o.roll = (d) => { for (const w of o.w) w.rotation.z -= d; }; return o;
};
// little things that fly: sparks, needles, letters, paint
export class Bits extends T.InstancedMesh {
  constructor(geo, mat, n = 40, grav = -5) { super(geo, mat, n); this.p = Array.from({ length: n }, () => ({ l: 0 })); this.i = 0; this.grav = grav; this.o = new T.Object3D(); this.frustumCulled = false; this.floor = -9; this.step(0); }
  go(x, y, z, vx, vy, vz, life = 1, s = 1) { Object.assign(this.p[this.i], { x, y, z, vx, vy, vz, l: life, L: life, s, r: random() * 6 }); this.i = (this.i + 1) % this.p.length; }
  burst(n, x, y, z, sp = 2, up = 1, life = 1, s = 1) { for (let i = 0; i < n; i++) { const a = random() * TAU, e = random() * 2 - 1, q = sqrt(1 - e * e) * sp * (.5 + random() * .5); this.go(x, y, z, cos(a) * q, e * sp * .6 + up * (.6 + random() * .6), sin(a) * q, life * (.6 + random() * .5), s * (.6 + random() * .7)); } }
  step(dt) { const o = this.o; this.p.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy += this.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < this.floor) { p.y = this.floor; p.vx *= .8; p.vz *= .8; p.vy *= -.3; } at(o, p.x, p.y, p.z, p.r + p.l * 5, p.r, p.l * 4); o.scale.setScalar(max(.0001, p.s * smooth(p.l / p.L * 2.5))); } else { o.position.set(0, -50, 0); o.scale.setScalar(.0001); } o.updateMatrix(); this.setMatrixAt(i, o.matrix); }); this.instanceMatrix.needsUpdate = true; }
}
export const sparks = (c, n = 50, grav = -5, r = .05) => new Bits(new T.SphereGeometry(r, 10, 8), glow(c, 1.4), n, grav);
export const embers = (c = '#ff9a3c', n = 90) => { const b = new Bits(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), n, 0); return b; };
export const smoke = (c = '#e6e8ec', n = 30, r = .14) => new Bits(new T.SphereGeometry(r, 14, 10), new T.MeshStandardMaterial({ color: c, roughness: 1, transparent: true, opacity: .6 }), n, .25);
export const letters = (n = 14) => new Bits(rb(.24, .16, .02, .009, '#fff').geometry, M('#fdf6e3', .7), n, -2.2);
