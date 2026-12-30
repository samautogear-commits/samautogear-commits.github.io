// The tip part and the list of all our places, at the bottom of all our sites. Empty the tip link to hide its button.
const TIP_LINK = 'https://www.paypal.com/paypalme/LanternAndRocket';
const GIT = 'https://github.com/samautogear-commits/', ITCH = 'https://lanternrocket.itch.io/';
const DOORS = [
  ['Skyfall Frontier', ['Play here', '/skyfall-frontier-web/play.html'], ['Download', '/download/skyfall-frontier/'], ['Player guide', '/skyfall-guide.html'], ['About the game', '/skyfall-frontier-web/'], ['itch.io', ITCH + 'skyfall-frontier'], ['Playgama', 'https://playgama.ai/play/mkvwbdpy3p4ooc'], ['Film on YouTube', 'https://youtu.be/FLQv60Idq2A'], ['Short film', 'https://youtube.com/shorts/PKrOs0wTCTA']],
  ['Galactic Overrun', ['Play here', '/space-wars-web/play.html'], ['Player guide', '/space-wars-guide.html'], ['About the game', '/space-wars-web/'], ['Download', '/download/galactic-overrun/'], ['itch.io', ITCH + 'galactic-overrun'], ['Playgama', 'https://playgama.ai/play/7zxeiiivk3irp5'], ['Film on YouTube', 'https://youtu.be/QHR6TDM1GVQ'], ['Short film', 'https://youtube.com/shorts/ycPcIF2e2GE']],
  ['Drakvarn', ['Play here', '/drakvarn-web/play.html'], ['Player guide', '/drakvarn-guide.html'], ['About the game', '/drakvarn-web/'], ['Download', '/download/drakvarn/'], ['itch.io', ITCH + 'drakvarn'], ['Film on YouTube', 'https://youtu.be/Dqp7m1tPKBI']],
  ['More games', ['Pine Needle Heist', '/pine-needle-heist/'], ['Sandal Summit 3D', '/sandal-summit/'], ['Little Harbor Light', '/little-harbor-light/'], ['Earth Streets', '/earth-streets/'], ['INFINITY', '/infinity/'], ['Veyr Atrium', '/veyr-atrium/'], ['Dreadspire', '/dreadspire/'], ['Castle Arena', '/castle-arena-web/'], ['Stormpost', '/stormpost/'], ['The Long Noon', '/the-long-noon/'], ['Stormletter', '/stormletter/'], ['Loudlight', '/loudlight/'], ['Tidewheel Karts', '/tidewheel-karts/'], ['Grumblefall', '/grumblefall/'], ['Hairpin Summer', '/hairpin-summer/'], ['Skyhitch', '/skyhitch/'], ['Yard Zero', '/yard-zero/'], ['Cold Signal', '/cold-signal/'], ['The Bell Below', '/the-bell-below/'], ['Cinder Run', '/cinder-run/'], ['Cycle Stuff', '/cycle-stuff/'], ['Cycle Stuff: After Hours', '/cycle-stuff-after-hours/'], ['Tiny Frontier', '/tiny-frontier/'], ['Oil to Agartha', '/oil-to-agartha/'], ['Static Hollow', '/static-hollow/'], ['Needle and Roar', '/needle-and-roar/'], ['Glimmerglobe', '/glimmerglobe/'], ['Brinewake', '/brinewake/'], ['Muck and Thunder', '/muck-and-thunder/'], ['Last Water Out', '/last-water-out/'], ['Breakwater Salvage', '/breakwater-salvage/'], ['Sunvault', '/sunvault/'], ['The Sleepwalking Hills', '/the-sleepwalking-hills/'], ['Wet Paint Ridge', '/wet-paint-ridge/'], ['Rustbloom Valley', '/rustbloom-valley/'], ['Till They Find You', '/till-they-find-you/']],
  ['Lantern & Rocket', ['Front page', '/'], ['All downloads', '/download/'], ['Get a game for $1', '/get-a-game/'], ['T-shirts', '/shirts/'], ['Hats', '/hats/'], ['Socks', '/socks/'], ['Shoes', '/shoes/'], ['YouTube channel', 'https://www.youtube.com/@LanternAndRocket'], ['All games on itch.io', ITCH], ['All packs for game makers', '/game-assets/'], ['Sound maker', '/sound-maker/'], ['Texture maker', '/texture-maker/'], ['Sky maker', '/sky-maker/'], ['Godot 4 guides', '/guides/'], ['Sci-fi sound pack', '/sounds/'], ['Fantasy sound pack', '/fantasy-sounds/'], ['64 surfaces for 3D games', '/surfaces/'], ['32 skies for 3D games', '/skies/'], ['33 moving game effects', '/effects/'], ['88 nature models', '/nature/'], ['45 animated people', '/animated-people/'], ['64 animated animals', '/animated-animals/'], ['145 food models', '/food-models/'], ['494 menu pieces', '/game-menus/'], ['384 game icons', '/game-icons/'], ['108 home models', '/home-models/'], ['76 town models', '/town-models/'], ['80 space models', '/space-models/'], ['85 dungeon models', '/dungeon/'], ['Websites for small shops', '/small-shop-websites/'], ['About', '/about.html'], ['Privacy', '/privacy.html'], ['Terms', '/terms.html'], ['Licenses', '/licenses/'], ['Accessibility', '/accessibility/']],
];
{
  const el = (tag, text, css) => { const e = document.createElement(tag); e.textContent = text; e.style.cssText = css; return e; };
  const f = document.querySelector('footer'), put = (s) => f ? f.before(s) : document.body.append(s);
  const row = el('p', '', 'display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin:16px 0');
  const add = (href, text) => {
    const a = el('a', text, 'display:inline-block;background:#ffc857;color:#0d1030;font-weight:800;font-size:19px;padding:13px 24px;text-decoration:none');
    a.href = href; a.target = '_blank'; a.rel = 'noopener'; row.append(a);
  };
  if (/^https:\/\/(www\.)?paypal\.(me|com)\//i.test(TIP_LINK)) add(TIP_LINK, 'Send a tip with PayPal');
  // The message to the players, on every page about the games
  if (!/^\/(sounds|sound-maker|texture-maker|sky-maker|guides|fantasy-sounds|surfaces|skies|effects|nature|dungeon|game-assets|space-models|town-models|home-models|game-icons|game-menus|food-models|animated-animals|animated-people|small-shop-websites|privacy|terms|licenses|accessibility|get-a-game|download|shirts|hats|socks|shoes)/.test(location.pathname) && !document.getElementById('note')) {
    const s = el('section', '', 'position:relative;z-index:1;background:#3c3f45;color:#f4eedd;border-radius:16px;max-width:960px;margin:34px auto 10px;padding:26px 18px;text-align:center;border:2px solid #ffc857'), r = el('p', '', 'display:flex;flex-wrap:wrap;gap:14px;justify-content:center;margin:16px 0');
    s.id = 'note';
    const p = (t) => el('p', t, 'margin:8px auto;max-width:640px');
    {
      const a = el('a', 'Get a game for $1', 'display:inline-block;background:#ffc857;color:#0d1030;font-weight:800;font-size:24px;padding:18px 34px;border-radius:12px;text-decoration:none'); a.href = '/get-a-game/'; r.append(a);
    }
    s.append(el('h2', 'These games are not done yet', 'margin:0 0 6px'),
      p('We keep working on them, and we plan an update about every week until they are done.'),
      p('Pay $1 once, and a game is yours forever, with every update.'), r,
      p('You can play free in your browser. The Windows downloads are free for now and get the updates too. Later they will cost $1.'),
      el('p', 'Thank you for playing. I love you all!', 'margin:12px 0 0;font-weight:800;font-size:21px'));
    put(s);
  }
  if (row.children.length && !document.getElementById('help')) {
    const s = el('section', '', 'position:relative;z-index:1;max-width:960px;margin:34px auto 10px;padding:26px 18px;text-align:center');
    s.append(el('h2', 'Like the games?', 'margin:0 0 6px'), row, el('p', 'A tip is a gift: you get nothing for it, and we are not a charity. No money? Sharing a game with a friend helps a lot too.', 'margin:0;font-size:16px;opacity:.75'));
    put(s);
  }
  let box = document.getElementById('doors');
  if (!box) { const s = el('section', '', 'position:relative;z-index:1;max-width:960px;margin:0 auto;padding:20px 18px'); s.append(el('h2', 'Every way in', 'margin:0 0 10px'), box = el('div', '', '')); put(s); }
  box.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:26px';
  for (const [name, ...links] of DOORS) {
    const d = el('div', '', ''); d.append(el('h3', name, 'margin:0 0 4px;font-size:21px'));
    for (const [text, href] of links) { const a = el('a', text, 'display:block;padding:5px 0'); a.href = href; if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } d.append(a); }
    box.append(d);
  }
}
