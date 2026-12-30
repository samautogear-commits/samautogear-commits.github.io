// One clear canvas over the whole page. Each toy is drawn at the place of its box, and the rocket flies from box to box and circles them.
import { T, G, at, V, me, sph, lathe, ext, cyl, tor, M, glow, sin, cos, PI, TAU, min, max, clamp, mix, smooth, random, Bits, embers, halo } from './kit.js?3';
import { TOYS } from './toys.js?3';
const makeRocket = () => {
  const red = M('#a83a22', .35, .5), o = G(lathe([[0, -.52], [.16, -.5], [.27, -.2], [.29, .1], [.2, .48], [.09, .72], [0, .84]], M('#7b8294', .3, .85)), lathe([[.215, .44], [.2, .48], [.09, .72], [0, .85]], red), tor(.105, .032, M('#c9ccd2', .25, .9), 0, .16, .275), sph(.1, glow('#ffb04a', 1.6), 0, .16, .25), cyl(.12, .18, .14, M('#55585f', .4, .8), 0, -.56));
  for (let i = 0; i < 3; i++) { const f = ext([[.2, -.18], [.48, -.5], [.5, -.78], [.36, -.68], [.18, -.52]], .03, .025, red), q = G(f); q.rotation.y = i / 3 * TAU + PI / 2; o.add(q); }
  const fl = G(lathe([[0, -.75], [.05, -.55], [.11, -.18], [.07, 0], [0, 0]], glow('#ff9a2a', 2)), lathe([[0, -.45], [.03, -.32], [.06, -.1], [.04, 0], [0, 0]], glow('#fff3b8', 2))); fl.position.y = -.62; for (const f of fl.children) f.castShadow = false; o.add(fl, halo('#ff8a2c', 2.6, .75, 0, -.8, 0)); o.fl = fl; return o;
};
export function start(flat) {
  const cv = document.getElementById('stage'); let ren;
  try { ren = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'low-power' }); } catch { return flat(); }
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; flat(); });
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.15; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.autoClear = false; ren.setClearColor(0, 0);
  // soft studio light, made here
  const room = new T.Scene(), wall = (c, i, ...p) => room.add(me(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) }), ...p));
  room.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#0d1019', side: T.BackSide }))); wall('#a9bfff', 3.4, 0, 11, 2, 0, 0, 0, [9, .3, 7]); wall('#8fabff', 1.6, -11, 3, 4, 0, 0, 0, [.3, 6, 7]); wall('#ffb066', 1.1, 11, 3, -2, 0, 0, 0, [.3, 6, 7]); wall('#08090e', 1, 0, -9, 0, 0, 0, 0, [30, .3, 30]);
  const pm = new T.PMREMGenerator(ren), env = pm.fromScene(room, .03).texture;
  const scene = new T.Scene(); scene.environment = env; scene.environmentIntensity = .8;
  const sun = new T.DirectionalLight('#9ab6ff', 4); sun.position.set(-3.8, 6, -3.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -3.3, right: 3.3, top: 3.6, bottom: -3, near: 1, far: 16 }); sun.shadow.normalBias = .045; sun.shadow.bias = -.0012; sun.shadow.radius = 3; const ember = new T.PointLight('#ff9d4a', 0, 0, 1.6), front = new T.DirectionalLight('#aebfe8', .55); front.position.set(3, 3, 6); scene.add(sun, ember, front, new T.HemisphereLight('#5d74b8', '#0a0a10', .55));
  const cam = new T.PerspectiveCamera(30, 1, .1, 60), sky = new T.Scene(); sky.environment = env; const s2 = new T.DirectionalLight('#b8c8ff', 2.6); s2.position.set(-1, 2, 2); sky.add(s2, s2.target);
  const far = new T.PerspectiveCamera(30, 1, 10, 9000), rocket = makeRocket(), puff = embers(); puff.grav = 0; sky.add(rocket, puff);
  const boxes = [...document.querySelectorAll('.toy')].map((el) => ({ el, id: el.dataset.toy, yaw: 0, spin: 0, a: 99, t: random() * 9 }));
  let W = 0, H = 0, dead = false, last = 0, going = false, now = 0, focus = boxes[0]; const pos = V(-200, 200, 0), vel = V(0, 0, 0), want = V(0, 0, 0), aim = V(0, 1, 0), up = V(0, 1, 0), quat = new T.Quaternion(); let ang = 0, smo = 0, fine = 1, slow = 0;
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; ren.setPixelRatio(min(devicePixelRatio, 2, Math.sqrt(4.5e6 / (W * H))) * fine); ren.setSize(W, H, false); far.aspect = W / H; far.position.z = H / 2 / Math.tan(PI / 12); far.updateProjectionMatrix(); wake(); };
  const build = (b) => { try { b.toy = TOYS[b.id](); } catch (e) { console.error(b.id, e); b.toy = { g: new T.Group(), tick() {} }; } b.toy.g.visible = false; scene.add(b.toy.g); };
  const tap = (b) => { if (!b.toy) return; b.a = 0; b.toy.tap?.(); b.spin += .9; wake(); };
  const paint = (b, r) => {
    const g = b.toy.g; g.visible = true; g.rotation.y = b.yaw + sin(b.t * .35) * .42 + (b.toy.turn || 0);
    ren.setViewport(r.left, H - r.bottom, r.width, r.height); ren.setScissor(r.left, H - r.bottom, r.width, r.height); ren.setScissorTest(true);
    cam.aspect = r.width / r.height; const d = 2.5 / sin(PI / 12) / min(1, cam.aspect * 1.05); cam.position.set(0, .95 + d * .3, d * .95); cam.lookAt(0, .95, 0); cam.updateProjectionMatrix(); const u = .536 * d / r.height; ember.position.set((pos.x - (r.left + r.right) / 2 + W / 2) * u, (pos.y - H / 2 + (r.top + r.bottom) / 2) * u + .95, pos.z * u); ember.intensity = (window.lrStill ? 20 : 30 + sin(now * 23) * 3 + sin(now * 37) * 2) * (1 + 1.4 * Math.exp(-b.a * 1.5)); ren.clearDepth(); ren.render(scene, cam); g.visible = false; ren.setScissorTest(false);
  };
  const fly = () => { ren.setViewport(0, 0, W, H); ren.clearDepth(); ren.render(sky, far); };
  const frame = (ms) => {
    going = false; if (dead) return; const still = window.lrStill, dt = still ? 0 : min(.05, (ms - last) / 1000 || .016); slow = ms - last < 400 ? mix(slow, ms - last > 27 ? 1 : 0, .03) : slow; last = ms; now += dt; if (slow > .8 && fine > .45) { fine *= .75; slow = 0; size(); } // a weak phone gets a softer picture, not a slow one
    const show = []; let best = 1e9, built = false;
    for (const b of boxes) {
      const r = b.el.getBoundingClientRect(); if (r.bottom < -H * .5 || r.top > H * 1.5 || r.width < 2) continue;
      if (!b.toy) { if (built) { wake(); continue; } build(b); built = true; }
      const m = Math.abs((r.top + r.bottom) / 2 - H / 2); if (m < best) { best = m; focus = b; b.r = r; } b.r = r; if (r.bottom > 0 && r.top < H) show.push(b);
    }
    // the rocket shoots to the toy in the middle of the screen and circles it
    if (focus?.r) {
      const r = focus.el.getBoundingClientRect(), R = min(r.width * .43, r.height * .5); ang += dt * 1.25; want.set((r.left + r.right) / 2 - W / 2 + cos(ang) * R, H / 2 - (r.top + r.bottom) / 2 + sin(ang * 2) * R * .22 + R * .12, sin(ang) * R);
      if (still) { pos.set(want.x, want.y + R * .5, R); aim.set(.3, 1, 0).normalize(); } else {
        const v0 = pos.clone(); pos.lerp(want, 1 - Math.exp(-dt * 4.2)); if (dt > 0) vel.copy(pos).sub(v0).divideScalar(dt); if (vel.length() > 25) aim.lerp(v0.copy(vel).normalize(), 1 - Math.exp(-dt * 9)).normalize();
        smo += dt * (42 + vel.length() * .05); while (smo > 1) { smo--; const q = pos.clone().addScaledVector(aim, -rocket.scale.x * 1.15); puff.go(q.x, q.y, q.z, -aim.x * 40 + (random() - .5) * 50, -aim.y * 40 + (random() - .5) * 50, 0, .35 + random() * .9, 1 + random() * 1.7); }
      }
      rocket.position.copy(pos); rocket.quaternion.setFromUnitVectors(up, aim); quat.setFromAxisAngle(up, now * 1.6); rocket.quaternion.multiply(quat); rocket.scale.setScalar(clamp(min(r.height, r.width) * .115, 28, 72)); rocket.fl.scale.set(1, .75 + sin(now * 47) * .16 + sin(now * 31) * .12 + clamp(vel.length() / 1500, 0, 1.3), 1); puff.step(dt);
    }
    ren.setScissorTest(false); ren.setViewport(0, 0, W, H); ren.clear();
    const back = pos.z < 0; if (back) fly();
    for (const b of show) { b.t += dt; b.a += dt; b.spin *= Math.exp(-dt * 1.8); if (!b.drag) b.yaw += b.spin * dt; if (!b.drag) b.yaw *= Math.exp(-dt * .12); b.toy.tick(b.t, dt, b.a); paint(b, b.r); }
    if (!back) fly(); if (!still) wake();
  };
  const wake = () => { if (!going && !dead && !document.hidden) { going = true; requestAnimationFrame(frame); } };
  for (const b of boxes) {
    let x = null, x0 = 0, t0 = 0; const el = b.el;
    el.addEventListener('pointerdown', (e) => { x = x0 = e.clientX; t0 = e.timeStamp; b.spin = 0; b.drag = true; });
    el.addEventListener('pointermove', (e) => { if (x === null) return; const d = (e.clientX - x) * .011; if (Math.abs(e.clientX - x0) > 6 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId); b.yaw += d; b.spin = mix(b.spin, d * 50, .4); x = e.clientX; wake(); });
    el.addEventListener('pointerup', (e) => { if (x !== null && Math.abs(e.clientX - x0) < 8 && e.timeStamp - t0 < 700) tap(b); x = null; b.drag = false; }); el.addEventListener('pointercancel', () => { x = null; b.drag = false; });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(b); } });
  }
  addEventListener('resize', size); addEventListener('scroll', wake, { passive: true }); addEventListener('lr-still', () => { last = performance.now(); wake(); }); document.addEventListener('visibilitychange', () => { last = performance.now(); wake(); });
  size(); window.lrStage = { boxes, tap, ren };
}
