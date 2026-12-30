// The front page: buttons that lean, the 3D menu, the videos, and the moving toys
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
let still = null; try { still = localStorage.getItem('lr-still'); } catch { /* no storage */ }
window.lrStill = still === '1' || (still === null && matchMedia('(prefers-reduced-motion: reduce)').matches);
const sb = $('#still'), word = () => { sb.textContent = window.lrStill ? 'Start moving pictures' : 'Stop moving pictures'; }; word();
sb.onclick = () => { window.lrStill = !window.lrStill; try { localStorage.setItem('lr-still', window.lrStill ? '1' : '0'); } catch { /* no storage */ } word(); dispatchEvent(new Event('lr-still')); };
// buttons lean to the pointer
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch' || window.lrStill) return;
  const b = e.target.closest?.('.b3'); if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 22 + 'deg'); b.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 26 + 'deg');
  if (!b.out) { b.out = 1; b.addEventListener('pointerleave', () => { b.style.setProperty('--rx', '0deg'); b.style.setProperty('--ry', '0deg'); }); }
}, { passive: true });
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
import('./stage.js?2').then((m) => m.start(flat)).catch((e) => { console.error(e); flat(); });
