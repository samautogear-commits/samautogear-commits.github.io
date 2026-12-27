// Game sound maker: every sound is computed here from waves and noise. No recordings, nothing is sent anywhere.
const RATE = 44100, $ = (i) => document.getElementById(i), QUIET = /[?&]quiet/.test(location.search);
const WAVES = ['square', 'saw', 'triangle', 'sine', 'noise', 'metal'];
// key: [name, low, high, step, start value, group]
const P = {
  wave: ['Wave', 0, 5, 1, 0, 'Tone'], pitch: ['Pitch', 30, 2400, 1, 440, 'Tone'], slide: ['Pitch slides', -6, 6, .05, 0, 'Tone'], jump: ['Second tone', -24, 24, 1, 0, 'Tone'], when: ['Second tone starts', .02, .6, .01, .1, 'Tone'],
  shape: ['Shape of the wave', .05, .5, .01, .5, 'Tone'], wob: ['Wobble', 0, 1, .01, 0, 'Tone'], wobs: ['Wobble speed', 1, 40, .5, 8, 'Tone'],
  rise: ['Starts softly', 0, .5, .005, 0, 'Length'], hold: ['Holds', 0, 1, .01, .08, 'Length'], fade: ['Fades out', .02, 2, .01, .25, 'Length'], punch: ['Punch', 0, 1, .01, 0, 'Length'],
  noise: ['Noise in it', 0, 1, .01, 0, 'Colour'], low: ['Muffled', 0, 1, .01, 0, 'Colour'], sweep: ['Gets muffled', -1, 1, .01, 0, 'Colour'], high: ['Thin', 0, 1, .01, 0, 'Colour'], crush: ['Old computer', 0, 1, .01, 0, 'Colour'], echo: ['Echo', 0, 1, .01, 0, 'Colour']
};
const R = (a, b) => a + Math.random() * (b - a), pick = (...a) => a[Math.floor(Math.random() * a.length)];
const KINDS = {
  Coin: () => ({ wave: pick(0, 2, 3), pitch: R(700, 1400), jump: pick(5, 7, 12), when: R(.05, .11), hold: R(.08, .15), fade: R(.2, .5), punch: R(.2, .5), shape: R(.2, .5) }),
  Laser: () => ({ wave: pick(0, 1, 2), pitch: R(900, 2200), slide: R(-6, -2.5), hold: R(.03, .1), fade: R(.1, .3), punch: R(0, .4), shape: R(.1, .5), high: R(0, .3) }),
  Explosion: () => ({ wave: 4, pitch: R(200, 900), slide: R(-2, -.4), hold: R(.08, .25), fade: R(.6, 1.6), punch: R(.4, 1), low: R(.25, .55), sweep: R(.2, .6), echo: R(0, .4) }),
  Jump: () => ({ wave: pick(0, 2, 3), pitch: R(180, 380), slide: R(1.6, 4), hold: R(.06, .14), fade: R(.1, .25), shape: R(.2, .5), low: R(0, .3) }),
  Hit: () => ({ wave: pick(0, 1, 4), pitch: R(160, 500), slide: R(-5, -2), hold: R(.01, .05), fade: R(.08, .22), noise: R(.2, .7), punch: R(.4, 1), low: R(0, .4) }),
  'Power-up': () => ({ wave: pick(0, 1, 2), pitch: R(260, 520), slide: R(.8, 2.2), jump: pick(0, 4, 7), when: R(.12, .25), wob: R(0, .35), wobs: R(8, 22), hold: R(.2, .4), fade: R(.25, .5), echo: R(0, .4) }),
  Click: () => ({ wave: pick(0, 2, 3), pitch: R(500, 1600), slide: R(-3, 1), hold: R(.005, .02), fade: R(.03, .07), low: R(0, .4) }),
  Magic: () => ({ wave: pick(2, 3, 5), pitch: R(500, 1100), slide: R(.2, 1.4), wob: R(.2, .6), wobs: R(6, 18), jump: pick(4, 7, 12), when: R(.1, .3), rise: R(0, .08), hold: R(.2, .4), fade: R(.6, 1.4), echo: R(.4, .8) }),
  Alarm: () => ({ wave: pick(0, 1), pitch: R(500, 900), wob: R(.5, 1), wobs: R(2, 6), hold: R(.6, 1), fade: R(.05, .2), shape: R(.3, .5), low: R(0, .4) }),
  'Game over': () => ({ wave: pick(0, 1, 2), pitch: R(300, 500), slide: R(-1.4, -.6), jump: pick(-3, -5, -7), when: R(.2, .4), wob: R(0, .3), wobs: R(5, 9), hold: R(.4, .6), fade: R(.5, 1), echo: R(.1, .5) }),
  Monster: () => ({ wave: pick(1, 5), pitch: R(45, 120), slide: R(-1, .6), wob: R(.4, .9), wobs: R(8, 26), noise: R(.1, .4), rise: R(.03, .12), hold: R(.3, .6), fade: R(.3, .7), low: R(.2, .5), punch: R(0, .5) }),
  Surprise: () => { const o = {}; for (const k in P) if (Math.random() < .6) o[k] = P[k][1] + Math.random() * (P[k][2] - P[k][1]); o.hold = R(.02, .5); o.fade = R(.05, 1); o.pitch = 60 * Math.pow(30, Math.random()); o.low = R(0, .5); o.high = R(0, .3); return o; }
};
const clean = (o) => { const s = {}; for (const k in P) { const [, a, b, st, d] = P[k]; let v = Number(o[k] ?? d); if (!Number.isFinite(v)) v = d; v = Math.min(b, Math.max(a, v)); s[k] = +(Math.round(v / st) * st).toFixed(3); } return s; };
let now = clean({}), last = [], ctx = null, src = null;

function compute(s) { // gives the samples of one sound, from -1 to 1
  const len = s.rise + s.hold + s.fade, tail = s.echo > 0 ? .9 * s.echo : 0, n = Math.ceil((len + tail) * RATE) + 64, out = new Float32Array(n);
  let ph = 0, seed = 12345, held = 0, nz = 0, lp = 0, lp2 = 0, hp = 0, cr = 0, crn = 0;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x3fffffff - 1; };
  for (let i = 0; i < Math.ceil(len * RATE); i++) {
    const t = i / RATE; let f = s.pitch * Math.pow(2, s.slide * t / Math.max(.15, len) * Math.min(1, len / .3));
    if (s.jump && t >= s.when) f *= Math.pow(2, s.jump / 12);
    f *= Math.pow(2, s.wob * .5 * Math.sin(2 * Math.PI * s.wobs * t)); f = Math.min(12000, Math.max(12, f));
    ph += f / RATE; const q = ph % 1; let v;
    if (Math.floor(ph * 16) !== held) { held = Math.floor(ph * 16); nz = rnd(); }
    if (s.wave === 0) v = q < s.shape ? 1 : -1; else if (s.wave === 1) v = q * 2 - 1; else if (s.wave === 2) v = 1 - 4 * Math.abs(q - .5); else if (s.wave === 3) v = Math.sin(2 * Math.PI * q);
    else if (s.wave === 4) v = nz; else v = Math.sin(2 * Math.PI * q + 3 * Math.sin(2 * Math.PI * ph * 1.41) * Math.exp(-t * 3));
    if (s.noise) v = v * (1 - s.noise * .7) + rnd() * s.noise;
    const cut = Math.min(1, Math.max(0, s.low + s.sweep * t / len)); if (cut > 0) { const c = 1 - Math.exp(-2 * Math.PI * 16000 * Math.pow(.008, cut) / RATE); lp += (v - lp) * c; lp2 += (lp - lp2) * c; v = lp2; }
    if (s.high > 0) { const c = 1 - Math.exp(-2 * Math.PI * 60 * Math.pow(50, s.high) / RATE); hp += (v - hp) * c; v -= hp; }
    if (s.crush > 0) { if (++crn >= 1 + s.crush * 22) { crn = 0; const l = Math.pow(2, 8 - s.crush * 5.5); cr = Math.round(v * l) / l; } v = cr; }
    let e; if (t < s.rise) e = t / s.rise; else if (t < s.rise + s.hold) e = 1 + s.punch * (1 - (t - s.rise) / s.hold); else { const x = 1 - (t - s.rise - s.hold) / s.fade; e = x * x; }
    out[i] = v * e * Math.min(1, i / 40);
  }
  if (s.echo > 0) { const d = Math.round(.13 * RATE); for (let i = d; i < n; i++) out[i] += out[i - d] * s.echo * .5; }
  let m = 0; for (const v of out) m = Math.max(m, Math.abs(v)); const g = m > 1e-6 ? .8 / m : 0, end = Math.min(400, n); for (let i = 0; i < n; i++) out[i] *= g * Math.min(1, (n - 1 - i) / end); return out;
}
function wav(a) {
  const b = new ArrayBuffer(44 + a.length * 2), d = new DataView(b), w = (p, t) => { for (let i = 0; i < t.length; i++) d.setUint8(p + i, t.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + a.length * 2, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, RATE, true); d.setUint32(28, RATE * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, a.length * 2, true);
  for (let i = 0; i < a.length; i++) d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a[i])) * 32767, true); return new Blob([b], { type: 'audio/wav' });
}
function draw(a) {
  const c = $('wave'), g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h); g.fillStyle = '#ffc857';
  for (let x = 0; x < w; x += 4) { let m = 0; for (let i = Math.floor(x / w * a.length); i < (x + 4) / w * a.length; i++) m = Math.max(m, Math.abs(a[i] || 0)); const y = Math.max(2, m * h * 1.15); g.fillRect(x, (h - y) / 2, 3, y); }
  $('long').textContent = (a.length / RATE).toFixed(2) + ' seconds';
}
function play() {
  const a = compute(now); draw(a); if (QUIET) return a;
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); if (src) try { src.stop(); } catch (e) { /* it ended already */ }
  const b = ctx.createBuffer(1, a.length, RATE); b.getChannelData(0).set(a); src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.start(); return a;
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), label = (k, v) => k === 'wave' ? WAVES[v] : k === 'pitch' ? Math.round(v) + ' Hz' : /rise|hold|fade|when/.test(k) ? v.toFixed(2) + ' s' : String(v);
function show() { for (const k in P) { $('p_' + k).value = now[k]; $('v_' + k).textContent = label(k, now[k]); $("p_" + k).setAttribute("aria-valuetext", label(k, now[k])); } try { history.replaceState(null, '', location.pathname + location.search + '#' + Object.keys(P).map((k) => now[k]).join('_')); } catch (e) { /* too many changes in a short time */ } }
function set(o, name) {
  now = clean(o); show(); play(); if (!name) return; $('name').value = name.toLowerCase().replace(/[^a-z]+/g, '_');
  last = [{ name, s: { ...now } }, ...last.filter((x) => !same(x.s, now))].slice(0, 12); const l = $('last'); l.textContent = '';
  for (const x of last) { const b = document.createElement('button'); b.type = 'button'; b.textContent = x.name; b.onclick = () => { now = { ...x.s }; $('name').value = x.name.toLowerCase().replace(/[^a-z]+/g, '_'); show(); play(); }; l.append(b); }
}
for (const k in KINDS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => set(KINDS[k](), k); $('kinds').append(b); }
for (const g of ['Tone', 'Length', 'Colour']) {
  const f = document.createElement('fieldset'), t = document.createElement('legend'); t.textContent = g; f.append(t);
  for (const k in P) if (P[k][5] === g) {
    const r = document.createElement('label'), n = document.createElement('span'), v = document.createElement('output'), i = document.createElement('input'); n.textContent = P[k][0]; v.id = 'v_' + k; i.id = 'p_' + k; i.type = 'range'; i.setAttribute("aria-label", P[k][0]); v.setAttribute("aria-hidden", "true"); [i.min, i.max, i.step] = [P[k][1], P[k][2], P[k][3]];
    i.oninput = () => { now[k] = Number(i.value); v.textContent = label(k, now[k]); i.setAttribute("aria-valuetext", v.textContent); }; i.onchange = () => { now = clean(now); show(); play(); }; r.append(n, v, i); f.append(r);
  }
  $('sliders').append(f);
}
$('play').onclick = play;
$('vary').onclick = () => { const o = { ...now }; for (const k in P) if (k !== 'wave' && k !== 'jump' && (o[k] !== P[k][4] || Math.random() < .12)) o[k] += (P[k][2] - P[k][1]) * R(-.05, .05) * (k === 'pitch' ? .6 : 1); set(o, last[0] ? $('name').value.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()) : 'Sound'); };
$('save').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(wav(compute(now))); a.download = ($('name').value.replace(/[^\w-]+/g, '_') || 'sound') + '.wav'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); $('said').textContent = 'Saved: ' + a.download; };
$('link').onclick = async () => { try { await navigator.clipboard.writeText(location.href.replace(/[?&]quiet/, '')); $('said').textContent = 'The link to this sound is copied.'; } catch (e) { $('said').textContent = 'Copy the address of this page. It holds your sound.'; } };
document.addEventListener('keydown', (e) => { if (e.code === 'Space' && !/INPUT|BUTTON|A/.test(e.target.tagName)) { e.preventDefault(); play(); } });
const h = decodeURIComponent(location.hash.slice(1)).split('_'), ks = Object.keys(P); now = clean(h.length === ks.length ? Object.fromEntries(ks.map((k, i) => [k, h[i]])) : { wave: 0, pitch: 990, jump: 5, when: .08, hold: .1, fade: .35, punch: .4 }); show(); draw(compute(now));
