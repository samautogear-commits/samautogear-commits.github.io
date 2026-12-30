// Thumb controls for our games that were made for a keyboard and a mouse. Only on phones and tablets.
// Before this file: window.PHONE = { stick:'wasd', run:'Shift', look:1, big:['Fire','m0'], btn:[['Jump','Space'],...], more:[['Map','KeyM'],...], esc:'Escape', always:()=>bool }
(() => {
  const P = window.PHONE || {}, touch = matchMedia('(pointer:coarse)').matches || /[?&]phone/.test(location.search);
  if (!touch) return;
  // a phone has a very sharp, small screen: fewer dots keep the game quick
  const real = window.devicePixelRatio || 1; try { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => Math.min(real, P.sharp || 1.8) }); } catch (e) { /* keep */ }
  // Safari on the iPhone cannot catch a mouse. The game asks for it, we say yes, and the thumbs move it.
  let held = null, once = false; const tell = () => document.dispatchEvent(new Event('pointerlockchange'));
  Object.defineProperty(document, 'pointerLockElement', { configurable: true, get: () => held });
  HTMLElement.prototype.requestPointerLock = Element.prototype.requestPointerLock = function () { if (held !== this) { held = this; once = true; setTimeout(() => { tell(); show(); }, 0); } return Promise.resolve(); };
  document.exitPointerLock = Document.prototype.exitPointerLock = () => { if (held) { held = null; letGo(); setTimeout(() => { tell(); show(); }, 0); } };

  const NUM = { Space: [' ', 32], Escape: ['Escape', 27], Enter: ['Enter', 13], Tab: ['Tab', 9], ShiftLeft: ['Shift', 16], ControlLeft: ['Control', 17], AltLeft: ['Alt', 18], ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40], ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39] };
  const cv = () => document.querySelector('canvas#canvas,canvas#c,canvas') || document.body, down = new Map(); let mx = innerWidth / 2, my = innerHeight / 2;
  const key = (code, on) => { const k = NUM[code] || (code.startsWith('Key') ? [code[3].toLowerCase(), code.charCodeAt(3)] : [code.slice(5), code.charCodeAt(5)]); const e = new KeyboardEvent(on ? 'keydown' : 'keyup', { key: k[0], code, bubbles: true, cancelable: true }); Object.defineProperty(e, 'keyCode', { value: k[1] }); cv().dispatchEvent(e); };
  const mouse = (t, b, dx, dy) => { for (const n of t === 'move' ? ['pointermove', 'mousemove'] : [t === 1 ? 'mousedown' : 'mouseup']) { const C = n[0] === 'p' && window.PointerEvent ? PointerEvent : MouseEvent, e = new C(n, { clientX: mx, clientY: my, button: b, buttons: t === 1 ? 1 << b : 0, bubbles: true, cancelable: true, pointerType: 'mouse' }); Object.defineProperty(e, 'movementX', { value: dx || 0 }); Object.defineProperty(e, 'movementY', { value: dy || 0 }); cv().dispatchEvent(e); } };
  const act = (a, on) => { const n = (down.get(a) || 0) + (on ? 1 : -1); if (n < 0) return; down.set(a, n); if (on ? n > 1 : n > 0) return; if (a === 'wheel') { if (on) cv().dispatchEvent(new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true })); } else if (/^m\d/.test(a)) mouse(on ? 1 : 0, a === 'm2' ? 2 : +a[1]); else key(a, on); };
  const letGo = () => { for (const [a, n] of down) if (n > 0) { down.set(a, 1); act(a, false); } dirs = ''; stick = null; look = null; if (nub) nub.style.display = 'none'; document.querySelectorAll('#ph .on').forEach((e) => e.classList.remove('on')); };

  const css = document.createElement('style'); css.textContent = `html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#ph{position:fixed;inset:0;z-index:4;touch-action:none;display:none;font:700 13px/1.1 -apple-system,system-ui,sans-serif;color:#fff}#ph.go{display:block}#ph.free{pointer-events:none}#ph.free>*{pointer-events:auto}
#ph .b{position:absolute;width:58px;height:58px;border-radius:50%;background:rgba(10,16,26,.42);border:2px solid rgba(255,255,255,.55);display:grid;place-items:center;text-align:center;text-shadow:0 1px 3px #000;touch-action:none;box-sizing:border-box}#ph .b.big{width:80px;height:80px;font-size:16px}#ph .b.on{background:rgba(255,200,87,.6)}
#ph .t,#phx{min-width:52px;height:40px;border-radius:12px;background:rgba(10,16,26,.55);border:1px solid rgba(255,255,255,.45);display:grid;place-items:center;padding:0 10px;box-sizing:border-box}#ph .t.on{background:rgba(255,200,87,.6)}
#ph .row{position:absolute;top:calc(6px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:8px}#ph .grid{position:absolute;top:54px;left:50%;transform:translateX(-50%);width:min(92vw,560px);display:none;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px;border-radius:14px;background:rgba(5,9,16,.8)}#ph .grid.open{display:flex}#ph .grid .t{min-height:48px;min-width:74px}
#phn{position:absolute;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;border:2px solid rgba(255,255,255,.4);background:rgba(10,16,26,.25);display:none;pointer-events:none}#phn i{position:absolute;left:32px;top:32px;width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.55)}
#phx{position:fixed;z-index:4;top:calc(6px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));display:none;color:#fff;font:700 15px system-ui,sans-serif;touch-action:none}
#pht{position:fixed;inset:0;z-index:7;background:#05070cee;color:#fff;display:none;place-content:center;text-align:center;font:700 22px/1.5 system-ui,sans-serif;padding:24px}#pht button{font:inherit;font-size:17px;margin-top:18px;padding:12px 22px;border:0;border-radius:12px;background:#ffc857;color:#10231c}`;
  document.head.append(css);
  const el = (c, t, up) => { const e = document.createElement('div'); e.className = c; if (t) e.textContent = t; if (up) up.append(e); return e; };
  const ph = el(P.look === 0 ? 'free' : ''); ph.id = 'ph'; const nub = el('', '', ph); nub.id = 'phn'; const dot = document.createElement('i'); nub.append(dot);
  let stick = null, look = null, dirs = '', far = false;
  const K = { u: 'KeyW', d: 'KeyS', l: 'KeyA', r: 'KeyD' };
  const steer = (x, y) => { let s = ''; const d = Math.hypot(x, y); if (d > 16) { if (y < -d * .38) s += 'u'; if (y > d * .38) s += 'd'; if (x < -d * .38) s += 'l'; if (x > d * .38) s += 'r'; } for (const c of 'udlr') if (s.includes(c) !== dirs.includes(c)) act(K[c], s.includes(c)); dirs = s; const f = !!P.run && d > 62 && s.includes('u'); if (f !== far) { far = f; act(P.run, f); } const k = Math.min(1, 44 / (d || 1)); dot.style.transform = `translate(${x * k}px,${y * k}px)`; };
  const drop = () => { if (far) { far = false; act(P.run, false); } if (dirs) steer(0, 0); stick = null; nub.style.display = 'none'; };
  const btn = (e, a) => { const on = new Map();
    e.addEventListener('touchstart', (v) => { v.preventDefault(); v.stopPropagation(); for (const t of v.changedTouches) { on.set(t.identifier, [t.clientX, t.clientY]); e.classList.add('on'); act(a, true); } }, { passive: false });
    e.addEventListener('touchmove', (v) => { v.preventDefault(); v.stopPropagation(); for (const t of v.changedTouches) { const p = on.get(t.identifier); if (p && P.look !== 0) { turn(t.clientX - p[0], t.clientY - p[1]); p[0] = t.clientX; p[1] = t.clientY; } } }, { passive: false });
    const off = (v) => { v.preventDefault(); v.stopPropagation(); for (const t of v.changedTouches) if (on.delete(t.identifier)) act(a, false); if (!on.size) e.classList.remove('on'); };
    e.addEventListener('touchend', off, { passive: false }); e.addEventListener('touchcancel', off, { passive: false }); };
  const turn = (x, y) => { const s = (P.look || 1) * 2.4; if (x || y) mouse('move', 0, x * s, y * s); };
  // where the round buttons sit, counted from the lower right corner
  const UP = P.up || 0, SPOT = [[96, 22], [106, 92], [26, 116], [172, 40], [176, 110], [98, 164], [28, 188], [240, 26]];
  if (P.big) { const e = el('b big', P.big[0], ph); e.style.right = 'calc(16px + env(safe-area-inset-right))'; e.style.bottom = 'calc(' + (22 + UP) + 'px + env(safe-area-inset-bottom))'; btn(e, P.big[1]); }
  (P.btn || []).forEach((b, i) => { const e = el('b', b[0], ph), s = b[2] || SPOT[i]; if (s[0] < 0) e.style.left = `calc(${-s[0]}px + env(safe-area-inset-left))`; else e.style.right = `calc(${s[0]}px + env(safe-area-inset-right))`; e.style.bottom = `calc(${s[1] + UP}px + env(safe-area-inset-bottom))`; btn(e, b[1]); });
  const row = el('row', '', ph), grid = el('grid', '', ph);
  if (P.rowx) { row.style.left = `calc(${P.rowx}px + env(safe-area-inset-left))`; row.style.transform = 'none'; }
  if (P.esc !== null) btn(el('t', 'Menu', row), P.esc || 'Escape');
  for (const b of P.top || []) btn(el('t', b[0], row), b[1]);
  if (P.more) { const m = el('t', 'More', row); m.addEventListener('touchstart', (v) => { v.preventDefault(); v.stopPropagation(); grid.classList.toggle('open'); }, { passive: false }); for (const b of P.more) { const e = el('t', b[0], grid); btn(e, b[1]); e.addEventListener('touchend', () => setTimeout(() => grid.classList.remove('open'), 80)); } }
  ph.addEventListener('touchstart', (v) => { v.preventDefault(); for (const t of v.changedTouches) if (t.clientX < innerWidth * .45 && !stick && P.stick !== 0) { stick = { id: t.identifier, x: t.clientX, y: t.clientY }; nub.style.display = 'block'; nub.style.left = t.clientX + 'px'; nub.style.top = t.clientY + 'px'; dot.style.transform = ''; } else if (!look && P.look !== 0) look = { id: t.identifier, x: t.clientX, y: t.clientY }; }, { passive: false });
  ph.addEventListener('touchmove', (v) => { v.preventDefault(); for (const t of v.changedTouches) { if (stick && t.identifier === stick.id) steer(t.clientX - stick.x, t.clientY - stick.y); else if (look && t.identifier === look.id) { turn(t.clientX - look.x, t.clientY - look.y); look.x = t.clientX; look.y = t.clientY; } } }, { passive: false });
  const end = (v) => { v.preventDefault(); for (const t of v.changedTouches) { if (stick && t.identifier === stick.id) drop(); if (look && t.identifier === look.id) look = null; } };
  ph.addEventListener('touchend', end, { passive: false }); ph.addEventListener('touchcancel', end, { passive: false });
  for (const n of ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'click']) ph.addEventListener(n, (e) => e.stopPropagation());
  // closing a page inside a game (things, map, talk): the same as Escape
  const x = document.createElement('div'); x.id = 'phx'; x.textContent = 'Back'; btn(x, P.esc || 'Escape');
  const note = document.createElement('div'); note.id = 'pht'; note.innerHTML = 'Please turn your phone sideways.<br><button>Play like this anyway</button>'; let fine = false; note.querySelector('button').onclick = () => { fine = true; show(); };
  function show() { const on = P.always ? !!P.always() : !!held; if (P.lock && !!held !== on) { held = on ? document.querySelector(P.lock) : null; setTimeout(tell, 0); } if (!on && ph.classList.contains('go')) letGo(); ph.classList.toggle('go', on); x.style.display = !on && once && P.esc !== null && !P.noback ? 'grid' : 'none'; note.style.display = !fine && !P.tall && innerHeight > innerWidth ? 'grid' : 'none'; }
  const begin = () => { document.body.append(ph, x, note); show(); }; if (document.body) begin(); else addEventListener('DOMContentLoaded', begin);
  addEventListener('resize', show); if (P.always) setInterval(show, 250);
  addEventListener('blur', letGo); document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || !e.target.closest('.scr,#ov,.panel')) e.preventDefault(); }, { passive: false });
  window.PHONE_ON = true;
})();
