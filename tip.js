// The donate part at the bottom of all our sites. Empty a link to hide its button.
const TIP_LINK = 'https://www.paypal.com/paypalme/LanternAndRocket';
const STORY_LINK = 'https://gofund.me/ee93e5d76';
{
  const s = document.createElement('section');
  s.style.cssText = 'max-width:960px;margin:34px auto 10px;padding:26px 18px;text-align:center';
  const row = document.createElement('p');
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin:16px 0';
  const line = (tag, text, css) => { const e = document.createElement(tag); e.textContent = text; e.style.cssText = css; return e; };
  const add = (href, text) => {
    const a = line('a', text, 'display:inline-block;background:#ffc857;color:#10231c;font-weight:800;font-size:19px;padding:13px 24px;text-decoration:none');
    a.href = href; a.target = '_blank'; a.rel = 'noopener'; row.append(a);
  };
  if (/^https:\/\/gofund\.me\//i.test(STORY_LINK)) add(STORY_LINK, 'Give on GoFundMe');
  if (/^https:\/\/(www\.)?paypal\.(me|com)\//i.test(TIP_LINK)) add(TIP_LINK, 'Send a tip with PayPal');
  if (row.children.length && !document.getElementById('help')) {
    s.append(line('h2', 'Like the games?', 'margin:0 0 6px'), line('p', 'If you donate, it would really help me out.', 'margin:0'), row, line('p', 'No money? Sharing a game with a friend helps a lot too.', 'margin:0;font-size:16px;opacity:.75'));
    const f = document.querySelector('footer'); f ? f.before(s) : document.body.append(s);
  }
}
