// Texture maker: every picture is computed here from noise and shapes. Nothing is sent anywhere. All patterns repeat without a seam.
const $ = (i) => document.getElementById(i);
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 974711); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n, mix = (a, b, t) => a + (b - a) * t, sat = (v) => Math.min(1, Math.max(0, v)), step = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
function noise(u, v, n, m, s) { // smooth noise that repeats after n cells across and m down
  const x = u * n, y = v * m, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), h = (k, l) => hash(mod(i + k, n), mod(j + l, m), s);
  return mix(mix(h(0, 0), h(1, 0), p), mix(h(0, 1), h(1, 1), p), q);
}
function fbm(u, v, n, m, s, o = 5) { let r = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { r += a * noise(u, v, n << i, m << i, s + i * 17); t += a; a *= .5; } return r / t; }
function cells(u, v, n, s, loose = .9) { // nearest two points: [distance, second distance, number of the cell]
  const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const c = mod(i + k, n), d = mod(j + l, n), dx = i + k + .5 + (hash(c, d, s) - .5) * loose - x, dy = j + l + .5 + (hash(c, d, s + 5) - .5) * loose - y, e = Math.sqrt(dx * dx + dy * dy); if (e < a) { b = a; a = e; id = hash(c, d, s + 9); } else if (e < b) b = e; }
  return [a, b, id];
}
// a pattern gives [height, share of the main colour (0 = second colour), brightness]; n = how many, r = roughness, s = seed
const K = {
  Bricks: [['#a4553a', '#b9b0a2'], 6, (u, v, n, r, s) => { const m = n * 2, y = v * m, j = Math.floor(y), x = u * n + (j % 2) * .5, i = mod(Math.floor(x), n), a = x - Math.floor(x), b = y - j, w = (fbm(u, v, 16, 16, s) - .5) * .05 * r, e = Math.min(Math.min(a, 1 - a) * 2, Math.min(b, 1 - b)) + w, k = step(.05, .12, e), f = fbm(u, v, 32, 32, s + 3), c = hash(i, j, s); return [k * (.72 + .16 * c) + (f - .5) * .3 * r, k, .78 + .35 * c + (f - .5) * .5 * r]; }],
  Cobbles: [['#8b8f96', '#4a4740'], 8, (u, v, n, r, s) => { const [a, b, c] = cells(u, v, n, s, .8), e = b - a, k = step(.05, .2, e), f = fbm(u, v, 24, 24, s + 3); return [k * (.95 - a * .7) + (f - .5) * .25 * r, k, .72 + .4 * c + (f - .5) * .6 * r]; }],
  'Stone blocks': [['#8f8a80', '#55514a'], 4, (u, v, n, r, s) => { const y = v * n, j = Math.floor(y), o = hash(j, 3, s), x = u * n * .5 * 2 + o, i = mod(Math.floor(x), n), a = x - Math.floor(x), b = y - j, w = (fbm(u, v, 8, 8, s) - .5) * .09 * r, e = Math.min(a, 1 - a, b, 1 - b) + w, k = step(.02, .09, e), f = fbm(u, v, 16, 16, s + 3), c = hash(i, j, s); return [k * (.7 + .2 * c) + (f - .5) * .5 * r, k, .78 + .3 * c + (f - .5) * .8 * r]; }],
  Planks: [['#9a6a3c', '#3a2414'], 5, (u, v, n, r, s) => { const x = u * n, i = Math.floor(x), a = x - i, o = hash(i, 1, s), y = v * 2 + o, j = mod(Math.floor(y), 2), b = y - Math.floor(y), e = Math.min(Math.min(a, 1 - a), Math.min(b, 1 - b) * 5), k = step(.015, .05, e), c = hash(i, j, s), g = noise(u, v, n * 14, 5, s + i * 31 + j) * .6 + noise(u, v, n * 40, 9, s + 7) * .4, w = Math.sin((a * 5 + fbm(u, v, n * 2, 3, s + 2 + i + j * 7, 3) * 5) * 6.283) * .5 + .5; return [k * (.72 + .1 * c) - (g * .22 + w * .1) * r * k, k, .74 + .34 * c - (g - .5) * .5 * r - w * .16 * r]; }],
  Tiles: [['#e8e4da', '#9b968c'], 5, (u, v, n, r, s) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, e = Math.min(a, 1 - a, b, 1 - b), k = step(.02, .05, e), c = hash(i, j, s), f = fbm(u, v, 8, 8, s + 2); return [k * (.85 + .03 * c) + (f - .5) * .05 * r, k, .94 + .08 * c + (f - .5) * .3 * r]; }],
  Checkers: [['#ece6d8', '#2b2d35'], 6, (u, v, n, r, s) => { n += n % 2; const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, e = Math.min(a, 1 - a, b, 1 - b), k = step(.005, .025, e), f = Math.abs(fbm(u, v, 5, 5, s) - .5); return [k * .8 + .1, (i + j) % 2 ? 1 : 0, (.35 + .65 * k) * (1 - r * .5 * step(.03, 0, f))]; }],
  Metal: [['#8d97a3', '#39404a'], 3, (u, v, n, r, s) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, e = Math.min(a, 1 - a, b, 1 - b), k = step(.012, .03, e), c = hash(i, j, s), p = Math.hypot(Math.min(a, 1 - a) - .11, Math.min(b, 1 - b) - .11), q = step(.035, .02, p), f = noise(u, v, 4, 220, s) * .5 + fbm(u, v, 6, 6, s + 4) * .5; return [k * .7 + q * .28 + (f - .5) * .08 * r, k, .86 + .16 * c + q * .12 + (f - .5) * .5 * r]; }],
  Grass: [['#5f9a3c', '#2f5a24'], 10, (u, v, n, r, s) => { let h = 0; for (let k = 0; k < 3; k++) { const g = noise(u, mod(v + (fbm(u, v, 6, 6, s + k) - .5) * .05, 1), n * 14, n * 4, s + k * 7), q = noise(mod(u + (fbm(u, v, 5, 5, s + 9 + k) - .5) * .05, 1), v, n * 5, n * 12, s + k * 13); h = Math.max(h, g * (.6 + .4 * q)); } const f = fbm(u, v, 4, 4, s + 40); return [h * (.6 + .4 * r), sat(h * 1.5 - .45 + (f - .5)), .7 + h * .5 + (f - .5) * .5]; }],
  Dirt: [['#7d5a3c', '#4a3322'], 8, (u, v, n, r, s) => { const f = fbm(u, v, n, n, s, 6), [a, b, c] = cells(u, v, n * 2, s + 3, 1), p = c > .72 ? step(.32, .2, a) : 0; return [f * .7 * (.4 + r * .6) + p * .35, sat(f * 1.7 - .35 + p * .5), .75 + f * .45 + p * .3 * (c - .5)]; }],
  Sand: [['#dcc48c', '#b8955c'], 6, (u, v, n, r, s) => { const f = fbm(u, v, 3, 3, s), w = Math.sin((v * n + (f - .5) * 2.2) * 6.283) * .5 + .5, g = noise(u, v, 256, 256, s + 5); return [w * .55 + f * .2 + g * .12 * r, sat(.35 + w * .65), .9 + (g - .5) * .3 * r + (f - .5) * .2]; }],
  Rock: [['#978d82', '#4a443e'], 5, (u, v, n, r, s) => { const x = mod(u + (fbm(u, v, 4, 4, s + 50) - .5) * .28, 1), y = mod(v + (fbm(u, v, 4, 4, s + 60) - .5) * .28, 1), [a, b, c] = cells(x, y, n, s, 1), [d, e, g] = cells(x, y, n * 3, s + 3, 1), k = step(0, .22, b - a), q = step(0, .3, e - d), f = fbm(x, y, 12, 12, s + 7, 5), h = .3 + .3 * c + .22 * k + (.1 * q + .12 * g) * (.4 + r) + (f - .5) * .5 * r; return [h, sat(.25 + k * .4 + q * .2 + (f - .5) * 1.2), .76 + .2 * c + .1 * g + (f - .5) * .6 * r]; }],
  Snow: [['#f4f8ff', '#b9cde6'], 4, (u, v, n, r, s) => { const f = fbm(u, v, n, n, s, 4), g = noise(u, v, 200, 200, s + 3); return [f * .7 + g * .06 * r, sat(f * 1.8 - .4), .96 + (g - .5) * .1 * r]; }],
  Lava: [['#2a1c1a', '#ff7a1c'], 6, (u, v, n, r, s) => { const x = mod(u + (fbm(u, v, 5, 5, s) - .5) * .12 * r, 1), y = mod(v + (fbm(u, v, 5, 5, s + 8) - .5) * .12 * r, 1), [a, b, c] = cells(x, y, n, s, 1), k = step(.03, .16, b - a), f = fbm(u, v, 16, 16, s + 3); return [k * (.75 + .1 * c) + (f - .5) * .3 * k, k, k * (.8 + (f - .5)) + (1 - k) * (.9 + .3 * f)]; }],
  Ice: [['#bfe4f5', '#6fb1d8'], 4, (u, v, n, r, s) => { const f = fbm(u, v, n, n, s), [a, b] = cells(mod(u + (f - .5) * .1, 1), v, n, s + 3, 1), k = step(0, .035, b - a); return [.6 + k * .15 + (f - .5) * .3 * r, sat(f * 1.5 - .2), (k ? 1 : 1.2) * (.9 + (f - .5) * .4) + (1 - k) * .22]; }],
  Cloth: [['#b5443c', '#7e2b28'], 40, (u, v, n, r, s) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, o = (i + j) % 2, t = o ? Math.sin(a * 3.1416) * (.6 + .4 * Math.sin(b * 3.1416)) : Math.sin(b * 3.1416) * (.6 + .4 * Math.sin(a * 3.1416)), f = noise(u, v, n * 4, n * 4, s); return [t * .8 + (f - .5) * .3 * r, sat(t * 1.2), .82 + (f - .5) * .4 * r + hash(o ? i : j, o, s) * .14]; }],
  Leather: [['#7b4a2b', '#40230f'], 22, (u, v, n, r, s) => { const x = mod(u + (fbm(u, v, 9, 9, s) - .5) * .05, 1), y = mod(v + (fbm(u, v, 9, 9, s + 4) - .5) * .05, 1), [a, b, c] = cells(x, y, n, s, 1), k = step(0, .3, b - a), f = fbm(u, v, 6, 6, s + 3); return [k * .7 * (.4 + .6 * r), .35 + .65 * k, .85 + .12 * c + (f - .5) * .4]; }]
};
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let now = { kind: 'Bricks', n: 6, r: .6, depth: .6, seed: 7, a: '#a4553a', b: '#b9b0a2' };
function compute(o, z) { // colour, bumps (normal map, green up) and height as three pictures of z x z points
  const f = K[o.kind][2], A = rgb(o.a), B = rgb(o.b), H = new Float32Array(z * z), col = new ImageData(z, z), nor = new ImageData(z, z), hei = new ImageData(z, z);
  for (let y = 0, i = 0; y < z; y++) for (let x = 0; x < z; x++, i++) {
    const [h, m, l] = f((x + .5) / z, (y + .5) / z, o.n, o.r, o.seed); H[i] = sat(h); const k = i * 4, t = sat(m);
    for (let c = 0; c < 3; c++) col.data[k + c] = mix(B[c], A[c], t) * l; col.data[k + 3] = hei.data[k + 3] = nor.data[k + 3] = 255; hei.data[k] = hei.data[k + 1] = hei.data[k + 2] = H[i] * 255;
  }
  const g = o.depth * z / 22; for (let y = 0, i = 0; y < z; y++) for (let x = 0; x < z; x++, i++) {
    const dx = (H[y * z + (x + 1) % z] - H[y * z + (x + z - 1) % z]) * g, dy = (H[((y + 1) % z) * z + x] - H[((y + z - 1) % z) * z + x]) * g, l = Math.sqrt(dx * dx + dy * dy + 1), k = i * 4;
    nor.data[k] = 127.5 - dx / l * 127.5; nor.data[k + 1] = 127.5 + dy / l * 127.5; nor.data[k + 2] = 127.5 + 127.5 / l;
  }
  return { col, nor, hei };
}
function canvas(d) { const c = document.createElement('canvas'); c.width = c.height = d.width; c.getContext('2d').putImageData(d, 0, 0); return c; }
let wait = 0; const later = () => { clearTimeout(wait); wait = setTimeout(show, 60); };
function show() { // two by two, with light from the upper left, so the seams can be judged
  const z = 256, p = compute(now, z), v = $('view'), lit = new ImageData(z, z), L = [-.45, .5, .74]; v.width = v.height = z * 2;
  for (let i = 0; i < z * z * 4; i += 4) { const s = $('light').checked ? .45 + .8 * Math.max(0, (p.nor.data[i] / 127.5 - 1) * L[0] + (p.nor.data[i + 1] / 127.5 - 1) * L[1] + (p.nor.data[i + 2] / 127.5 - 1) * L[2]) : 1; for (let c = 0; c < 3; c++) lit.data[i + c] = p.col.data[i + c] * s; lit.data[i + 3] = 255; }
  const q = v.getContext('2d'), c = canvas(lit); for (const x of [0, z]) for (const y of [0, z]) q.drawImage(c, x, y);
  try { history.replaceState(null, '', location.pathname + '#' + [now.kind.replace(' ', '-'), now.n, now.r, now.depth, now.seed, now.a.slice(1), now.b.slice(1)].join('_')); } catch (e) { /* too many changes in a short time */ }
}
function fill() { for (const k of ['n', 'r', 'depth', 'a', 'b']) $(k).value = now[k]; for (const b of $('kinds').children) b.setAttribute('aria-pressed', b.textContent === now.kind); }
function pick(k) { now = { ...now, kind: k, n: K[k][1], r: .6, depth: .6, a: K[k][0][0], b: K[k][0][1], seed: 1 + Math.floor(Math.random() * 9999) }; fill(); show(); }
for (const k in K) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => pick(k); $('kinds').append(b); }
for (const k of ['n', 'r', 'depth']) $(k).oninput = () => { now[k] = Number($(k).value); later(); }; for (const k of ['a', 'b']) $(k).oninput = () => { now[k] = $(k).value; later(); }; $('light').onchange = show;
$('again').onclick = () => { now.seed = 1 + Math.floor(Math.random() * 9999); show(); };
$('colours').onclick = () => { const h = Math.random() * 360, s = 15 + Math.random() * 60, l = 35 + Math.random() * 35, c = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l / 100 - s / 100 * Math.min(l / 100, 1 - l / 100) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }; now.a = c(h, s, l); now.b = c((h + Math.random() * 60) % 360, s * .7, l * .5); fill(); show(); };
for (const [id, part, word] of [['s_col', 'col', 'color'], ['s_nor', 'nor', 'normal'], ['s_hei', 'hei', 'height']]) $(id).onclick = () => {
  const z = Number($('size').value); $('said').textContent = 'Computing...'; setTimeout(() => canvas(compute(now, z)[part]).toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = now.kind.toLowerCase().replace(' ', '_') + '_' + now.seed + '_' + word + '.png'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('said').textContent = 'Saved: ' + a.download; }, 'image/png'), 30);
};
$('link').onclick = async () => { try { await navigator.clipboard.writeText(location.href); $('said').textContent = 'The link to this texture is copied.'; } catch (e) { $('said').textContent = 'Copy the address of this page. It holds your texture.'; } };
{ const h = decodeURIComponent(location.hash.slice(1)).split('_'), k = (h[0] || '').replace('-', ' '), c = /^[0-9a-f]{6}$/i, lim = (v, a, b, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; }; if (h.length === 7 && Object.hasOwn(K, k) && c.test(h[5]) && c.test(h[6])) now = { kind: k, n: Math.round(lim(h[1], 2, 48, 6)), r: lim(h[2], 0, 1, .6), depth: lim(h[3], 0, 1, .6), seed: Math.round(lim(h[4], 1, 9999, 7)), a: '#' + h[5], b: '#' + h[6] }; fill(); show(); }
