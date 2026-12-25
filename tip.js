// The tip button for all our sites. Put the PayPal.me link between the quotes. While it is empty, no button shows.
const TIP_LINK = '';
if (/^https:\/\/(www\.)?paypal\.(me|com)\//i.test(TIP_LINK)) {
  const p = document.createElement('p'), a = document.createElement('a');
  a.href = TIP_LINK; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Like the games? Leave a tip';
  a.style.cssText = 'display:inline-block;background:#ffc439;color:#111;font:700 18px/1.3 system-ui,sans-serif;padding:13px 22px;border-radius:6px;text-decoration:none';
  p.style.cssText = 'text-align:center;margin:22px 0'; p.append(a);
  const f = document.querySelector('footer'); f ? f.before(p) : document.body.append(p);
}
