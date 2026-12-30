// The front page: buttons that lean, the 3D menu, the videos, and the moving toys
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
let still = null; try { still = localStorage.getItem('lr-still'); } catch { /* no storage */ }
window.lrStill = still === '1' || (still === null && matchMedia('(prefers-reduced-motion: reduce)').matches);
const sb = $('#still'), word = () => { sb.textContent = window.lrStill ? 'Start moving pictures' : 'Stop moving pictures'; }; word();
sb.onclick = () => { window.lrStill = !window.lrStill; try { localStorage.setItem('lr-still', window.lrStill ? '1' : '0'); } catch { /* no storage */ } word(); dispatchEvent(new Event('lr-still')); };
// buttons lean to the pointer
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || window.lrStill) return;
  const b = e.target.closest?.('.b3,.cube'); if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 24 + 'deg'); b.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 26 + 'deg');
  if (!b.out) { b.out = 1; b.addEventListener('pointerleave', () => { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); }); }
}, { passive: true });
// the walls: one shared 3D space. The view and the lantern light follow the pointer; on a phone they follow the scrolling
document.documentElement.classList.add('js');
const walls = $$('.wall').map((w) => ({ w, c: $$('.cube', w) })), lamp = { x: innerWidth / 2, y: innerHeight * .45 }, goal = { ...lamp }; let lit = false;
const eye = new IntersectionObserver((es) => { let n = 0; for (const e of es) { e.target.classList.toggle('see', e.isIntersecting); if (e.isIntersecting && !e.target.classList.contains('on')) { const c = e.target; c.classList.add('new'); setTimeout(() => { c.classList.add('on'); setTimeout(() => c.classList.remove('new'), 600); }, window.lrStill ? 0 : Math.min(180, 18 * n++)); } } shine(); }, { rootMargin: '140px' });
for (const { c } of walls) for (const q of c) eye.observe(q);
const shine = () => { if (!lit) { lit = true; requestAnimationFrame(beam); } };
const beam = () => {
  lit = false; const k = window.lrStill ? 1 : .16; lamp.x += (goal.x - lamp.x) * k; lamp.y += (goal.y - lamp.y) * k;
  const R = Math.max(400, Math.min(520, innerWidth * .62)), jobs = [];
  for (const { w, c } of walls) { const r = w.getBoundingClientRect(); if (r.bottom < -90 || r.top > innerHeight + 90) continue; jobs.push([w, 'perspectiveOrigin', `${(innerWidth / 2 + lamp.x) / 2 - r.left}px ${(innerHeight / 2 + lamp.y) / 2 - r.top}px`]); for (const q of c) if (q.classList.contains('see')) { const x = r.left + q.offsetLeft + q.offsetWidth / 2, y = r.top + q.offsetTop + q.offsetHeight / 2, d = Math.hypot(x - lamp.x, y - lamp.y) / R; jobs.push([q, '--l', Math.max(.2, 1 - d * .95).toFixed(2)]); } }
  for (const [e, p, v] of jobs) if (p === '--l') e.style.setProperty(p, v); else e.style[p] = v;
  if (Math.abs(goal.x - lamp.x) + Math.abs(goal.y - lamp.y) > 1) shine();
};
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; goal.x = e.clientX; goal.y = e.clientY; shine(); }, { passive: true }); addEventListener('scroll', shine, { passive: true }); addEventListener('resize', shine);
// Everything else
const eb = $('#else'), drop = $('#drop'), head = $('header');
const open = (on) => { document.documentElement.style.setProperty('--head', head.getBoundingClientRect().bottom + 'px'); drop.hidden = !on; eb.setAttribute('aria-expanded', on); };
eb.onclick = () => open(drop.hidden);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drop.hidden) { open(false); eb.focus(); } });
addEventListener('pointerdown', (e) => { if (!drop.hidden && !drop.contains(e.target) && !head.contains(e.target)) open(false); });
$('nav a[href="#board"]').addEventListener('click', () => open(false));
// old links that other pages still use
const old = { '#everywhere': () => open(true), '#films': () => $('.stop').scrollIntoView(), '#shirts': () => open(true), '#programs': () => open(true), '#help': () => $('#note').scrollIntoView() }[location.hash]; if (old) old();
// a video loads from YouTube only when it is pressed
for (const b of $$('.yt')) b.onclick = () => { const f = document.createElement('iframe'); f.className = 'yt'; f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1`; f.title = b.getAttribute('aria-label').replace('Play the ', ''); f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true; b.replaceWith(f); f.focus(); };
// the toys come after the page is there
const flat = () => { document.documentElement.classList.add('flat'); $('#stage').remove(); for (const t of $$('.stop .toy')) { const i = $('img', t.parentElement); if (i) t.style.backgroundImage = `url("${i.src}")`; $('.hint', t).remove(); t.removeAttribute('role'); t.tabIndex = -1; } };
import('./stage.js?3').then((m) => m.start(flat)).catch((e) => { console.error(e); flat(); });
