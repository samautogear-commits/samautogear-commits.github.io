// The tip button and the story button for all our sites. Empty a link to hide its button.
const TIP_LINK = 'https://www.paypal.com/paypalme/LanternAndRocket';
const STORY_LINK = 'https://www.gofundme.com/f/help-sam-keep-making-games-after-a-stroke';
{
  const p = document.createElement('p');
  p.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin:22px 0';
  const add = (href, text, back) => {
    const a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text;
    a.style.cssText = 'display:inline-block;color:#111;font:700 18px/1.3 system-ui,sans-serif;padding:13px 22px;border-radius:6px;text-decoration:none;background:' + back;
    p.append(a);
  };
  if (/^https:\/\/(www\.)?paypal\.(me|com)\//i.test(TIP_LINK)) add(TIP_LINK, 'Like the games? Leave a tip', '#ffc439');
  if (/^https:\/\/www\.gofundme\.com\/f\//i.test(STORY_LINK)) add(STORY_LINK, 'Read Sam\u2019s story on GoFundMe', '#a6e39a');
  if (p.children.length) { const f = document.querySelector('footer'); f ? f.before(p) : document.body.append(p); }
}
