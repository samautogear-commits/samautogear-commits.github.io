// Sky maker: the sky is a formula of the direction you look in, so it has no seams. Nothing is sent anywhere.
const $ = (i) => document.getElementById(i);
const FS = `precision highp float; varying vec2 q; uniform vec4 part; uniform float mode, face, yaw, pitch, wide, seed, sunh, sunr, suns, cloud, soft, csize, star, neb, haze; uniform vec3 top, low, gro, sun, cla, clb, na, nb;
float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float r=0., a=.5; for(int i=0;i<6;i++){ r+=a*n3(p); p=p*2.03+vec3(17.1,9.2,5.7); a*=.5; } return r/.984; }
vec3 stars(vec3 d, float n, float keep){ vec3 p=d*n, c=floor(p), r=vec3(0); for(int x=-1;x<2;x++) for(int y=-1;y<2;y++) for(int z=-1;z<2;z++){ vec3 k=c+vec3(x,y,z); float h=h3(k+seed+500.); if(h<keep){ vec3 o=normalize(k+.5+.7*(vec3(h3(k+seed+11.),h3(k+seed+23.),h3(k+seed+37.))-.5)); float b=h3(k+seed+51.), e=length(d-o)*n; r+=mix(vec3(1.,.82,.62),vec3(.7,.84,1.),h3(k+seed+71.))*(.25+.95*b*b*b)*smoothstep(.13+.12*b,.0,e); } } return r; }
float dens(vec3 d){ vec2 p=d.xz/(max(d.y,0.)+.16)*csize; vec3 s=vec3(p.x,seed*.37,p.y); float w=fbm(s*.6+3.); return fbm(s+w*1.1); }
void main(){ vec2 u=part.xy+q*part.zw; vec3 d;
 if(mode<.5){ vec2 s=(u*2.-1.)*vec2(wide,1.)*.72; d=normalize(vec3(s,-1.)); float a=cos(pitch),b=sin(pitch); d=vec3(d.x,d.y*a-d.z*b,d.y*b+d.z*a); a=cos(yaw); b=sin(yaw); d=vec3(d.x*a-d.z*b,d.y,d.x*b+d.z*a); }
 else if(mode<1.5){ float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.14159265; d=vec3(sin(a)*cos(b),sin(b),-cos(a)*cos(b)); }
 else { float s=u.x*2.-1.,t=u.y*2.-1.; if(face<.5) d=vec3(s,t,-1); else if(face<1.5) d=vec3(1,t,s); else if(face<2.5) d=vec3(-s,t,1); else if(face<3.5) d=vec3(-1,t,-s); else if(face<4.5) d=vec3(s,1,t); else d=vec3(s,-1,-t); d=normalize(d); }
 vec3 l=normalize(vec3(sin(sunr)*cos(sunh),sin(sunh),-cos(sunr)*cos(sunh))); float y=max(d.y,0.), g=dot(d,l);
 vec3 c=mix(low,top,1.-pow(1.-y,2.+2.*(1.-haze)));
 float up=smoothstep(-.02,.06,d.y), day=smoothstep(-.25,.1,sunh);
 if(neb>0.){ float w=fbm(d*2.+seed*.13), a=fbm(d*2.6+w*2.2+seed*.21), b=fbm(d*3.4-w*1.8+seed*.31+40.); vec3 m=na*pow(smoothstep(.38,.85,a),1.5)*1.5+nb*pow(smoothstep(.42,.9,b),1.6)*1.5; m*=.55+.9*fbm(d*9.+w*3.+seed); c+=m*neb; }
 if(star>0.) c+=(stars(d,46.,.16*star)+stars(d,95.,.13*star)*.6)*smoothstep(0.,.35,star)*(neb>0.?1.:smoothstep(.0,.3,d.y));
 c=1.-(1.-min(c,1.))*(1.-sun*(pow(max(g,0.),6.)*.22+pow(max(g,0.),60.)*.42)*step(.0001,suns)*(.4+.6*haze));
 float disc=smoothstep(cos(suns*1.12+.0005),cos(suns*.96),g)*step(.0001,suns); c=mix(c,sun*1.25,disc); c=1.-(1.-min(c,1.))*(1.-min(sun*pow(max(g,0.),900.)*.6*step(.0001,suns),1.));
 if(cloud>0.&&d.y>0.){ float e=mix(.02,.3,soft), k=mix(.74,.26,cloud), n=dens(d), m=smoothstep(k,k+e+.03,n); vec3 o=normalize(d+l*.09+vec3(0,.02,0)); float sh=clamp((n-dens(o))*3.2+.55,0.,1.); vec3 cc=mix(clb,cla,sh); cc=1.-(1.-min(cc,1.))*(1.-sun*pow(max(g,0.),8.)*(1.-m*.6)*.6*step(.0001,suns)); cc=mix(cc,low,.55*(1.-smoothstep(.0,.3,d.y))); c=mix(c,cc,m*smoothstep(.0,.14,d.y)); }
 vec3 f=mix(low,gro,smoothstep(0.,.35,-d.y)); c=mix(f,c,neb>0.&&gro==low?1.:smoothstep(-.012,.004,d.y));
 c+=(h3(vec3(gl_FragCoord.xy,seed))-.5)/255.; gl_FragColor=vec4(clamp(c,0.,1.),1.); }`;
const NUM = { sunh: ['Sun height', -10, 90, 1], sunr: ['Sun direction', -180, 180, 1], suns: ['Sun size', 0, 12, .1], cloud: ['Clouds', 0, 1, .01], soft: ['Soft clouds', 0, 1, .01], csize: ['Small clouds', .2, 3, .05], haze: ['Haze', 0, 1, .01], star: ['Stars', 0, 1, .01], neb: ['Space clouds', 0, 1, .01] };
const COL = { top: 'Sky above', low: 'Horizon', gro: 'Ground', sun: 'Sun', cla: 'Clouds, light side', clb: 'Clouds, dark side', na: 'Space cloud 1', nb: 'Space cloud 2' };
const B = { sunh: 40, sunr: 25, suns: 2, cloud: 0, soft: .4, csize: .9, haze: .5, star: 0, neb: 0, top: '#2a6fc9', low: '#bfe0f5', gro: '#6f7a72', sun: '#fff3d6', cla: '#ffffff', clb: '#93a7bf', na: '#5a2ea6', nb: '#1c7fb0' };
const K = {
  'Clear day': {}, 'Blue and white': { cloud: .5, soft: .35, top: '#1f66c4' }, Cloudy: { cloud: .8, soft: .8, top: '#5a83ad', low: '#c9d6df', clb: '#7f8d9b', suns: 0 },
  Sunset: { sunh: 4, suns: 3, cloud: .5, soft: .5, top: '#2b3a78', low: '#ff9a56', gro: '#3b2a30', sun: '#ffd08a', cla: '#ffb27a', clb: '#5c3f69', haze: .85 }, Dawn: { sunh: 6, suns: 2.4, cloud: .4, soft: .7, top: '#5b7fc4', low: '#ffd2c4', gro: '#574b58', sun: '#fff0d0', cla: '#ffe3dc', clb: '#a98fb5', haze: .9 },
  Storm: { cloud: .97, soft: .95, csize: .7, top: '#2a323d', low: '#6d7880', gro: '#2c3133', cla: '#7d8892', clb: '#262d36', suns: 0, haze: .4 }, 'Starry night': { sunh: 38, suns: 2.2, sun: '#e8eefc', top: '#050a1e', low: '#1a2b52', gro: '#080c16', star: .8, cloud: .28, soft: .7, cla: '#33456e', clb: '#0d1430', haze: .15 },
  'Deep space': { suns: 0, star: 1, neb: .85, top: '#03040c', low: '#03040c', gro: '#03040c' }, 'Red world': { sunh: 22, suns: 5, top: '#7a2f22', low: '#f0a468', gro: '#5c2a1c', sun: '#fff0c8', cloud: .42, soft: .9, cla: '#f4b98a', clb: '#8a3b2a', haze: .9 },
  'Green world': { sunh: 30, suns: 6, top: '#0e4a55', low: '#a8e6b0', gro: '#1d3a34', sun: '#f4ffd0', cloud: .5, soft: .5, cla: '#d8ffe0', clb: '#2f7a74', star: .25, haze: .7 }, Candy: { sunh: 35, suns: 6, top: '#6f7cf0', low: '#ffc4e4', gro: '#c48ad0', sun: '#fff7c8', cloud: .52, soft: .08, csize: .7, cla: '#ffffff', clb: '#ffb0dc', haze: .8 }, 'Dark magic': { sunh: 26, suns: 7, sun: '#c8f0ff', top: '#120726', low: '#5b2a86', gro: '#150a20', star: .5, cloud: .5, soft: .8, cla: '#9a5cc8', clb: '#1d0c34', haze: .8 }
};
let now = { ...B, kind: 'Blue and white', ...K['Blue and white'], seed: 12 }, yaw = 0, pitch = .28;
const glc = document.createElement('canvas'), gl = glc.getContext('webgl', { antialias: false, preserveDrawingBuffer: true }); let loc = {};
if (gl) {
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a; varying vec2 q; void main(){ q=a*.5+.5; gl_Position=vec4(a,0,1); }'], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  for (const k of ['part', 'mode', 'face', 'yaw', 'pitch', 'wide', 'seed', ...Object.keys(NUM), ...Object.keys(COL)]) loc[k] = gl.getUniformLocation(p, k);
} else $('said').textContent = 'This browser cannot draw the sky (WebGL is off).';
function paint(o, mode, w, h, part = [0, 0, 1, 1], face = 0) { // draws one piece of the sky into glc
  if (glc.width !== w || glc.height !== h) { glc.width = w; glc.height = h; } gl.viewport(0, 0, w, h); const f = (k, v) => gl.uniform1f(loc[k], v), r = Math.PI / 180;
  gl.uniform4f(loc.part, ...part); f('mode', mode); f('face', face); f('yaw', yaw); f('pitch', pitch); f('wide', w / h); f('seed', o.seed % 1000); for (const k in NUM) f(k, /^sun/.test(k) ? o[k] * r : o[k]);
  for (const k in COL) gl.uniform3f(loc[k], ...[1, 3, 5].map((i) => parseInt(o[k].slice(i, i + 2), 16) / 255)); gl.drawArrays(gl.TRIANGLES, 0, 3); return glc;
}
async function picture(o, mode, w, h, face = 0) { // big pictures are drawn in tiles, so the graphics card never waits long
  const c = document.createElement('canvas'), q = c.getContext('2d'), T = 512; c.width = w; c.height = h;
  for (let y = 0; y < h; y += T) { for (let x = 0; x < w; x += T) q.drawImage(paint(o, mode, T, T, [x / w, 1 - (y + T) / h, T / w, T / h], face), x, y); await new Promise((r) => setTimeout(r)); } return c;
}
let want = 0; const later = () => { if (!want) want = requestAnimationFrame(() => { want = 0; show(); }); };
function show() { if (!gl) return; if ($('lamp')) $('lamp').textContent = now.suns ? 'Sun light in Godot: rotation X ' + -now.sunh + ', Y ' + -now.sunr + '.' : ''; const v = $('view'), q = v.getContext('2d'); q.drawImage(paint(now, 0, v.width, v.height), 0, 0); }
const keys = [...Object.keys(NUM), ...Object.keys(COL)];
function link() { try { history.replaceState(null, '', location.pathname + '#' + [now.kind.replace(/ /g, '-'), now.seed, ...keys.map((k) => String(now[k]).replace('#', ''))].join('_')); } catch (e) { /* too many changes in a short time */ } }
function fill() { for (const k of keys) $('p_' + k).value = now[k]; for (const b of $('kinds').children) b.setAttribute('aria-pressed', b.textContent === now.kind); later(); link(); }
const rnd = () => 1 + Math.floor(Math.random() * 999);
for (const k in K) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => { now = { ...B, kind: k, ...K[k], seed: rnd() }; fill(); }; $('kinds').append(b); }
for (const k of keys) { const l = document.createElement('label'), i = document.createElement('input'), n = NUM[k]; l.textContent = n ? n[0] : COL[k]; i.id = 'p_' + k; if (n) { i.type = 'range'; [i.min, i.max, i.step] = n.slice(1); } else i.type = 'color'; i.oninput = () => { now[k] = n ? Number(i.value) : i.value; later(); }; i.onchange = link; l.append(i); $(n ? 'nums' : 'cols').append(l); }
$('again').onclick = () => { now.seed = rnd(); fill(); };
{ const v = $('view'); let at = null; v.onpointerdown = (e) => { at = [e.clientX, e.clientY]; v.setPointerCapture(e.pointerId); }; v.onpointerup = v.onpointercancel = () => { at = null; }; v.onpointermove = (e) => { if (!at) return; const s = 2.2 / v.clientWidth; yaw -= (e.clientX - at[0]) * s; pitch = Math.min(1.5, Math.max(-1.5, pitch + (e.clientY - at[1]) * s)); at = [e.clientX, e.clientY]; later(); };
  v.onkeydown = (e) => { const m = { ArrowLeft: [-.1, 0], ArrowRight: [.1, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (m) { e.preventDefault(); yaw += m[0]; pitch = Math.min(1.5, Math.max(-1.5, pitch + m[1])); later(); } }; }
const blob = (c) => new Promise((r) => c.toBlob(r, 'image/png')), name = () => 'sky_' + now.kind.toLowerCase().replace(/ /g, '_') + '_' + now.seed;
function give(b, n) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); $('said').textContent = 'Saved: ' + n; }
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 3988292384 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function zip(files) { // a plain zip without squeezing: PNG is small already
  const out = [], dir = []; let at = 0, size = 0; for (const [n, d] of files) {
    let c = 4294967295; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); c = (c ^ 4294967295) >>> 0; const nm = new TextEncoder().encode(n), mk = (sig, extra) => { const v = new DataView(new ArrayBuffer(extra ? 46 : 30)); let p = 0; const w = (x, s) => { s === 4 ? v.setUint32(p, x, true) : v.setUint16(p, x, true); p += s; }; w(sig, 4); if (extra) w(20, 2); w(20, 2); w(0, 2); w(0, 2); w(0, 2); w(33, 2); w(c, 4); w(d.length, 4); w(d.length, 4); w(nm.length, 2); w(0, 2); if (extra) { w(0, 2); w(0, 2); w(0, 2); w(0, 4); w(at, 4); } return new Uint8Array(v.buffer); };
    out.push(mk(0x04034b50, false), nm, d); const h = mk(0x02014b50, true); dir.push(h, nm); size += h.length + nm.length; at += 30 + nm.length + d.length; }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true); return new Blob([...out, ...dir, e.buffer], { type: 'application/zip' });
}
let busy = false; const job = (f) => async () => { if (busy || !gl) return; busy = true; $('said').textContent = 'Drawing...'; try { await f({ ...now }, Number($('size').value)); } catch (e) { $('said').textContent = 'That did not work. Please try a smaller size.'; } busy = false; show(); };
$('s_pano').onclick = job(async (o, w) => give(await blob(await picture(o, 1, w, w / 2)), name() + '.png'));
$('s_cube').onclick = job(async (o, w) => { const f = []; for (const [i, n] of ['front', 'right', 'back', 'left', 'up', 'down'].entries()) f.push([n + '.png', new Uint8Array(await (await blob(await picture(o, 2, w / 4, w / 4, i))).arrayBuffer())]); give(zip(f), name() + '_6_sides.zip'); });
$('link').onclick = async () => { link(); try { await navigator.clipboard.writeText(location.href); $('said').textContent = 'The link to this sky is copied.'; } catch (e) { $('said').textContent = 'Copy the address of this page. It holds your sky.'; } };
{ const h = decodeURIComponent(location.hash.slice(1)).split('_'), k = (h[0] || '').replace(/-/g, ' '); if (h.length === keys.length + 2 && Object.hasOwn(K, k)) { const o = { kind: k, seed: Math.min(999, Math.max(1, Math.round(Number(h[1])) || 1)) }; let ok = true; keys.forEach((x, i) => { const v = h[i + 2]; if (NUM[x]) { const m = Number(v); if (Number.isFinite(m)) o[x] = Math.min(NUM[x][2], Math.max(NUM[x][1], m)); else ok = false; } else if (/^[0-9a-f]{6}$/i.test(v)) o[x] = '#' + v; else ok = false; }); if (ok) now = o; } fill(); }
