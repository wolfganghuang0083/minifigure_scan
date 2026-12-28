// What the layout scripts share: every context may reach localhost only; pictures are answered locally.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766/';
const path = require('path');
const REPO = path.resolve(process.env.REPO || path.join(__dirname, '..', '..'));
const DIR = process.env.OUT || require('os').tmpdir();
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#e33"/><circle cx="5" cy="5" r="3" fill="#fc0"/></svg>';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFklEQVR4nGP8z8Dwn4EIwESMolGF1FMIAD2cAg7DsKOeAAAAAElFTkSuQmCC', 'base64');
// stand-ins that look like catalogue pictures (LOOK=1), drawn here: a figure, a small build or a single brick on white; colours picked from the address
const hashOf = u => { let h = 0; for (let i = 0; i < u.length; i++) h = (h * 31 + u.charCodeAt(i)) >>> 0; return h; };
const HUES = ['#d33', '#27c', '#2a6', '#e90', '#727', '#444', '#c59', '#0aa', '#964', '#789'];
function look(u) {
  const h = hashOf(u), a = HUES[h % 10], b = HUES[(h >> 4) % 10], c = HUES[(h >> 8) % 10];
  let body;
  if (/\/sets\/fig-|\/minifigs\/|fig-\d+/.test(u)) body = '<rect x="40" y="6" width="20" height="6" rx="2" fill="' + c + '"/><rect x="36" y="11" width="28" height="22" rx="7" fill="#fc3"/><circle cx="45" cy="21" r="1.6"/><circle cx="55" cy="21" r="1.6"/><path d="M45 26q5 4 10 0" fill="none" stroke="#000" stroke-width="1.4"/><path d="M32 36h36l5 27H27z" fill="' + a + '"/><rect x="20" y="38" width="9" height="24" rx="4" fill="' + a + '" transform="rotate(12 24 40)"/><rect x="71" y="38" width="9" height="24" rx="4" fill="' + a + '" transform="rotate(-12 76 40)"/><circle cx="19" cy="64" r="5" fill="#fc3"/><circle cx="81" cy="64" r="5" fill="#fc3"/><rect x="30" y="63" width="40" height="7" fill="' + b + '"/><rect x="30" y="70" width="19" height="24" fill="' + b + '"/><rect x="51" y="70" width="19" height="24" fill="' + b + '"/>';
  else if (/\/sets\//.test(u)) body = '<rect x="14" y="52" width="72" height="22" rx="3" fill="' + a + '"/><rect x="26" y="34" width="40" height="20" rx="3" fill="' + b + '"/><rect x="58" y="24" width="20" height="12" rx="2" fill="' + c + '"/><circle cx="30" cy="78" r="10" fill="#333"/><circle cx="30" cy="78" r="4" fill="#bbb"/><circle cx="70" cy="78" r="10" fill="#333"/><circle cx="70" cy="78" r="4" fill="#bbb"/>';
  else body = '<path d="M18 44l32-14 32 14v26L50 84 18 70z" fill="' + a + '"/><path d="M18 44l32 14 32-14" fill="none" stroke="#0003" stroke-width="2"/><path d="M50 58v26" stroke="#0003" stroke-width="2"/><ellipse cx="38" cy="40" rx="7" ry="3.5" fill="' + a + '" stroke="#0003"/><ellipse cx="62" cy="40" rx="7" ry="3.5" fill="' + a + '" stroke="#0003"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/>' + body + '</svg>';
}
const results = [], strayAll = [];      // strayAll: every request to another host, in any browser window of the script
const ok = (name, cond, extra) => { const l = (cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && extra !== '' ? ' :: ' + extra : ''); results.push(l); if (!cond || process.env.V) console.log(l); };
async function open(opts) {
  opts = opts || {};
  const browser = opts.browser || await chromium.launch();
  const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, locale: 'zh-TW', colorScheme: 'light' }, opts.ctx || {}));
  // the small text beside the first group header is where the list total now lives (there is no summary line any more)
  await ctx.addInitScript(() => { window.__sum = () => { const e = document.querySelector('#sResults .sg .n'); return e ? e.textContent : ''; }; });
  // ctl.browse(name) may return: undefined (pass through), {delay}, {fail:true}, {status}, {body}
  const ctl = { stray: [], imgs: [], hits: [], tw: [], browse: null, img: null, errors: [], active: 0, maxActive: 0 };
  // a page opened from disk (file:) is not a host; everything that has a host other than localhost is cut off
  await ctx.route(u => !(opts.file && u.protocol === 'file:') && !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), route => { ctl.stray.push(route.request().url()); strayAll.push(route.request().url()); route.abort('blockedbyclient'); });
  await ctx.route('https://cdn.rebrickable.com/**', route => {
    const u = route.request().url(); ctl.imgs.push(u);
    const r = ctl.img ? ctl.img(u) : null;
    if (r === 'fail') return route.fulfill({ status: 404, body: 'no' });
    if (process.env.PNG) return route.fulfill({ status: 200, contentType: 'image/png', body: PNG });      // closer to the real thing for timing: an SVG picture is a whole document each
    route.fulfill({ status: 200, contentType: 'image/svg+xml', body: process.env.LOOK ? look(u) : SVG });
  });
  // a figure without a catalogue picture shows the recognition service's: answered here as well
  await ctx.route('https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/**', route => { ctl.imgs.push(route.request().url()); route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }); });
  // the cards ask BigGo for asking prices: answered here with an empty list, never sent out
  await ctx.route('https://api.biggo.com/**', route => { ctl.tw.push(route.request().url()); route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{"result":true,"total":0,"list":[]}' }); });
  await ctx.route('**/data/browse/**', async route => {
    const name = new URL(route.request().url()).pathname.split('/data/browse/')[1];
    ctl.hits.push(name);
    const r = ctl.browse ? ctl.browse(name) : null;
    if (!r) return route.continue();
    if (r.delay) { ctl.active++; ctl.maxActive = Math.max(ctl.maxActive, ctl.active); await new Promise(res => setTimeout(res, r.delay)); ctl.active--; }
    if (r.fail) return route.abort('failed');
    if (r.status) return route.fulfill({ status: r.status, body: 'x' });
    if (r.body !== undefined) return route.fulfill({ status: 200, contentType: 'application/json', body: typeof r.body === 'string' ? r.body : JSON.stringify(r.body) });
    return route.continue();
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => ctl.errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) ctl.errors.push('CONSOLE ' + m.text()); });
  return { browser, ctx, page, ctl };
}
const shot = (page, name, full) => page.screenshot({ path: DIR + '/layout-' + name + '.png', fullPage: !!full });
// wait until the search page has stopped loading
const settled = page => page.waitForFunction(() => { const b = document.querySelector('#sResults'); const s = document.querySelector('#sStatus').textContent; const f = document.querySelector('.sfoot'); return !b.classList.contains('stale') && !b.hasAttribute('aria-busy') && !/讀取/.test(s) && !(f && /讀取更多/.test(f.textContent)); }, null, { timeout: 30000, polling: 50 });
const finish = (label) => { if (strayAll.length) ok('nothing was asked of another host', false, strayAll.slice(0, 5).join(' ')); const f = results.filter(l => l.startsWith('FAIL')); console.log(label + ': ' + (results.length - f.length) + ' passed, ' + f.length + ' failed'); require('fs').writeFileSync(DIR + '/' + label + '.log', results.join('\n') + '\n'); };
// wait until the given page (scan, search, collection…) is the one showing
const shown = (page, v) => page.waitForFunction(v => !document.querySelector('#view-' + v).hidden && document.querySelector('.tabbar a[aria-current]').dataset.tab === v, v);
module.exports = { chromium, BASE, DIR, REPO, open, shot, ok, results, settled, shown, finish };
