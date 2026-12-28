const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const REPO = path.resolve(process.env.REPO || path.join(__dirname, '..', '..'));
const OUT = process.env.OUT || require('os').tmpdir();      // screenshots and the files the page saves
const URL0 = process.env.BASE || 'http://localhost:8766/';
const results = [];
const ok = (name, cond, extra) => { results.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && extra !== '' ? ' :: ' + extra : '')); };
const item = (id, name, score, extra) => Object.assign({ id, name, img_url: 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/' + id + '/0.webp', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?M=' + id }], category: 'Star Wars', type: 'fig', score }, extra || {});
let fakeItems, apiMode, apiDelay, reqs, fakeColors, cat, tw;
const stray = [];      // requests to hosts the harness does not fake: they are blocked here and must stay empty
const reset = () => { apiMode = 'ok'; apiDelay = 120; reqs = []; fakeColors = null; tw = { mode: 'ok', delay: 0, hits: [], imgs: [], body: { result: true, total: 0, list: [] } }; cat = { mode: 'off', delay: 0, metaDelay: 0, files: {}, meta: { figs: 3, files: 1, source: 'Rebrickable', updated: '2026-12-24' }, hits: [] }; fakeItems = [
  item('sw0001a', 'Battle Droid without Back Plastic <b>x</b>', 0.93),
  item('sw0002', 'Boba Fett', 0.61),
  item('3626cpb0001', 'Minifigure, Head Standard Grin', 0.52, { img_url: 'javascript:alert(1)', external_sites: [{ name: 'bricklink', url: 'javascript:alert(2)' }], category: 'Minifigure, Head', type: 'part' }),
]; };
reset();
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#e33"/><circle cx="5" cy="5" r="3" fill="#fc0"/></svg>';
async function wire(ctx) {
  // registered first, so it only catches what none of the fakes below handles
  await ctx.route(u => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), route => { stray.push(route.request().url()); route.abort('blockedbyclient'); });
  await ctx.route('https://api.brickognize.com/**', async route => {
    const req = route.request(), buf = req.postDataBuffer() || Buffer.alloc(0);
    reqs.push({ url: req.url().split('?')[0], query: req.url().split('?')[1] || '', ct: req.headers()['content-type'] || '', size: buf.length, head: buf.slice(0, 200).toString('latin1'), referer: req.headers()['referer'] || '' });
    const h = { 'access-control-allow-origin': '*' };
    if (apiMode === 'fail') return route.abort('failed');
    if (apiMode === '500') return route.fulfill({ status: 503, headers: h, body: 'x' });
    if (req.url().endsWith('/health/')) return route.fulfill({ status: 200, headers: h, contentType: 'application/json', body: '{"success":true}' });
    await new Promise(r => setTimeout(r, apiDelay));
    return route.fulfill({ status: 200, headers: h, contentType: 'application/json', body: JSON.stringify({ listing_id: 'abc', colors: fakeColors || undefined, bounding_box: { left: 100, upper: 80, right: 300, lower: 400, image_width: 480, image_height: 640, score: 0.9 }, items: apiMode === 'empty' ? [] : fakeItems }) });
  });
  await ctx.route('**/data/**', async route => {
    const u = new URL(route.request().url()), name = u.pathname.split('/data/')[1];
    cat.hits.push(name);
    if (cat.mode === 'off') return route.fulfill({ status: 404, body: 'not found' });
    if (name === 'meta.json') { if (cat.metaDelay) await new Promise(r => setTimeout(r, cat.metaDelay)); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(cat.meta) }); }
    if (cat.delay) await new Promise(r => setTimeout(r, cat.delay));
    if (cat.mode === 'fail') return route.abort('failed');
    const f = cat.files[name];
    if (f === undefined) return route.fulfill({ status: 404, body: 'not found' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: typeof f === 'string' ? f : JSON.stringify(f) });
  });
  await ctx.route('https://cdn.rebrickable.com/**', route => { cat.hits.push('IMG ' + route.request().url()); route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }); });
  await ctx.route('https://storage.googleapis.com/**', route => route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }));
  await ctx.route('https://api.biggo.com/**', async route => {
    const req = route.request();
    tw.hits.push({ url: req.url(), method: req.method(), headers: req.headers() });
    const h = { 'access-control-allow-origin': '*' };
    if (tw.delay) await new Promise(r => setTimeout(r, tw.delay));
    if (tw.mode === 'fail') return route.abort('failed');
    if (tw.mode === '500') return route.fulfill({ status: 503, headers: h, body: 'x' });
    if (tw.mode === 'text') return route.fulfill({ status: 200, headers: h, contentType: 'text/html', body: '<html>no</html>' });
    const b = typeof tw.body === 'function' ? tw.body(decodeURIComponent(req.url())) : tw.body;
    return route.fulfill({ status: 200, headers: h, contentType: 'application/json', body: typeof b === 'string' ? b : JSON.stringify(b) });
  });
  for (const h of ['img2.biggo.com', 'img.biggo.com', 'cf.shopee.tw', 'img.yec.tw', 'mall.iopenmall.tw', 'tshop.r10s.com']) await ctx.route('https://' + h + '/**', route => { tw.imgs.push(route.request().url()); route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }); });
  await ctx.route('https://evil.example/**', route => { reqs.push({ url: route.request().url() }); route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }); });
}
const last = () => reqs[reqs.length - 1];
const idle = page => page.waitForFunction(() => !document.querySelector('#stage').classList.contains('busy'));
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAFklEQVR4nGP8z8Dwn4EIwESMolGF1FMIAD2cAg7DsKOeAAAAAElFTkSuQmCC', 'base64');
const pick = async page => { await page.setInputFiles('#file', { name: 'p.png', mimeType: 'image/png', buffer: png }); };
const scanBy = async (page, fn) => { const n = reqs.length; await fn(); const t0 = Date.now(); while (reqs.length === n && Date.now() - t0 < 8000) await page.waitForTimeout(40); await idle(page); await page.waitForSelector('#resHead'); };
const askClick = async (page, n) => { await page.waitForSelector('#dlgAsk[open]'); await page.waitForTimeout(420); await page.locator('#dlgAsk .btn').nth(n).click(); };
// the bare address opens 搜尋 now; the scan page is #scan. A goto that only changes what follows the # does not load the page again (the bare
// address always did), so a page that is already on the site is taken off it first: the scan page then comes from a fresh load, as it did before.
const SCAN = URL0 + '#scan';
const openScan = async page => { if (page.url().split('#')[0] === URL0) await page.goto('about:blank'); await page.goto(SCAN); };

(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const mk = async (opts) => { const ctx = await browser.newContext(Object.assign({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, permissions: ['camera'], acceptDownloads: true, locale: 'zh-TW' }, opts || {})); await wire(ctx);
    const origNew = ctx.newPage.bind(ctx);
    ctx.newPage = async () => {
      const p = await origNew(); const oc = p.click.bind(p); p.fastClick = oc;
      p.click = async (...a) => { await p.waitForTimeout(520); return oc(...a); };
      const LP = Object.getPrototypeOf(p.locator('body'));
      if (!LP.__patched) { const lc = LP.click; LP.fastClick = lc; LP.click = async function (...a) { await this.page().waitForTimeout(520); return lc.apply(this, a); }; LP.__patched = true; }
      return p;
    };
    return ctx; };
  const errors = [];
  const watch = page => { page.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); }); };

