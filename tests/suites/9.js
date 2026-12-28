const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = process.env.OUT || require('os').tmpdir();      // screenshots and the files the page saves
const URL0 = process.env.BASE || 'http://localhost:8766/';
const results = [];
const ok = (name, cond, extra) => { results.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && extra !== '' ? ' :: ' + extra : '')); };
const item = (id, name, score, extra) => Object.assign({ id, name, img_url: 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/' + id + '/0.webp', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?M=' + id }], category: 'Star Wars', type: 'fig', score }, extra || {});
let fakeItems, apiMode, apiDelay, reqs, fakeColors, cat, tw, strayErrors;
const reset = () => { apiMode = 'ok'; apiDelay = 120; reqs = []; fakeColors = null; tw = { mode: 'ok', delay: 0, hits: [], imgs: [], body: { result: true, total: 0, list: [] } }; cat = { mode: 'off', delay: 0, metaDelay: 0, files: {}, meta: { figs: 3, files: 1, source: 'Rebrickable', updated: '2026-12-24' }, hits: [] }; fakeItems = [
  item('sw0001a', 'Battle Droid without Back Plastic <b>x</b>', 0.93),
  item('sw0002', 'Boba Fett', 0.61),
  item('3626cpb0001', 'Minifigure, Head Standard Grin', 0.52, { img_url: 'javascript:alert(1)', external_sites: [{ name: 'bricklink', url: 'javascript:alert(2)' }], category: 'Minifigure, Head', type: 'part' }),
]; };
reset();
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#e33"/><circle cx="5" cy="5" r="3" fill="#fc0"/></svg>';
async function wire(ctx) {
  // registered first, so it only catches what none of the fakes below handles: nothing but localhost is reached, and such a request shows up in the 'no page errors' checks
  await ctx.route(u => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), route => { if (typeof strayErrors !== 'undefined') strayErrors.push('STRAY ' + route.request().url().split('/').slice(0, 3).join('/')); route.abort('blockedbyclient'); });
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
  await ctx.route('https://img2.biggo.com/**', route => { tw.imgs.push(route.request().url()); route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }); });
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
// to the scan page of a page that is open, by its address: the middle button of the bar would also start the camera when the scan page is empty
const toScan = async page => { await page.evaluate(() => { location.hash = '#scan'; }); await page.waitForFunction(() => !document.querySelector('#view-scan').hidden && document.querySelector('#viewTitle').textContent === '掃描'); };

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
  const errors = []; strayErrors = errors;
  const watch = page => { page.on('pageerror', e => errors.push('PAGEERROR ' + e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); }); };

  /* ---------- A. main flow ---------- */
  const ctx = await mk(); const page = await ctx.newPage(); watch(page);
  await openScan(page);
  ok('A idle state', await page.locator('#stage').getAttribute('data-state') === 'idle');
  await page.screenshot({ path: path.join(OUT, 'n01-idle.png') });
  await page.click('[data-act="cam-start"]');
  await page.waitForSelector('#stage[data-state="live"]');
  await page.waitForFunction(() => document.querySelector('#video').videoWidth > 0);
  ok('A focus moved to shutter', await page.evaluate(() => document.activeElement.dataset.act === 'shoot'));
  await page.screenshot({ path: path.join(OUT, 'n02-live.png') });
  await page.click('[data-act="shoot"]');
  await page.waitForSelector('.match');
  ok('A request path auto', last().url.endsWith('/predict/'), last().url);
  ok('A multipart query_image, no referer', /multipart\/form-data/.test(last().ct) && /name="query_image"; filename="scan.jpg"/.test(last().head) && !last().referer, last().referer);
  ok('A camera stopped after shot', await page.evaluate(() => !document.querySelector('#video').srcObject));
  ok('A name escaped', (await page.locator('.match h2').textContent()).includes('<b>x</b>') && await page.locator('.match h2 b').count() === 0);
  ok('A bbox coords', (await page.evaluate(() => document.querySelector('#bbox').style.left)).startsWith('20.8'));
  ok('A alts', await page.locator('.alt').count() === 2);
  ok('A unsafe urls dropped, fallback link built', await page.locator('a[href^="javascript"], img[src^="javascript"]').count() === 0 && (await page.locator('.alt a').nth(1).getAttribute('href')) === 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3626cpb0001');
  ok('A price link', (await page.locator('.match .market a.btn', { hasText: 'BrickLink' }).getAttribute('href')) === 'https://www.bricklink.com/v2/catalog/catalogitem.page?M=sw0001a#T=P');
  ok('A confidence word', (await page.locator('.match .conf').textContent()).includes('很有把握'));
  ok('A focus on result heading', await page.evaluate(() => document.activeElement.id === 'resHead'));
  await page.waitForFunction(() => document.querySelector('#sr').textContent.length > 0);
  ok('A sr announcement', /找到 3 個可能的結果/.test(await page.locator('#sr').textContent()), await page.locator('#sr').textContent());
  await page.screenshot({ path: path.join(OUT, 'n03-result.png'), fullPage: true });

  await page.click('.match [data-act="add"]');
  ok('A toast add', (await page.locator('#toastMsg').textContent()).includes('已加入收藏'));
  ok('A add label + focus kept', (await page.locator('.match [data-act="add"]').textContent()).includes('已有 1') && await page.evaluate(() => document.activeElement.dataset.act === 'add' && document.activeElement.dataset.i === '0'));
  const tw = await page.locator('#toast').boundingBox();
  ok('A toast not squeezed', tw.width > 250, Math.round(tw.width) + 'px');
  await page.click('.match [data-act="add"]');
  await page.click('.alt [data-act="add"] >> nth=0');
  await page.click('.alt [data-act="add"] >> nth=1');
  await page.click('#toastAct');
  let col = await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')));
  ok('A adds + undo', col.length === 2 && col.find(r => r.id === 'sw0001a').qty === 2, JSON.stringify(col.map(r => [r.id, r.qty])));
  await page.click('.alt [data-act="add"] >> nth=1');
  ok('A alt button has item name for screen readers', (await page.locator('.alt [data-act="add"]').first().textContent()).includes('Boba Fett'));

  // close call note
  fakeItems = [item('sw0001b', 'Battle Droid B', 0.79), item('sw0001a', 'Battle Droid A', 0.72)];
  await scanBy(page, () => page.locator('.chip:has(input[value="fig"])').click());
  ok('A mode rescan path', last().url.endsWith('/predict/figs/'), last().url);
  ok('A close-call note + warn word', /第二名的分數很接近/.test(await page.locator('#results').textContent()) && (await page.locator('.match .conf').textContent()).includes('可能是這個'));
  reset();

  // mode change DURING loading is applied
  apiDelay = 700;
  await page.locator('.chip:has(input[value="auto"])').click();
  await page.waitForFunction(() => document.querySelector('#stage').classList.contains('busy'));
  await page.locator('.chip:has(input[value="set"])').fastClick();
  await page.waitForTimeout(100);
  await page.locator('.chip:has(input[value="part"])').fastClick();
  await idle(page); await page.waitForSelector('.match');
  ok('A mode change while loading -> last request matches chip', last().url.endsWith('/predict/parts/') && (await page.locator('.match').count()) === 1, reqs.slice(-3).map(r => r.url.split('.com')[1]).join(' '));
  apiDelay = 120;
  // arrow keys across the radio group: one upload, not one per key press
  await page.locator('input[name="mode"][value="auto"]').focus();
  const nKeys = reqs.length;
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(120); await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(900); await idle(page);
  ok('A three quick arrow-key changes send one request', reqs.length === nKeys + 1 && last().url.endsWith('/predict/figs/'), (reqs.length - nKeys) + ' sent, last ' + last().url.split('.com')[1]);
  // paste works even though focus sits on a type chip
  const nPaste = reqs.length;
  await page.evaluate(async b64 => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], 'c.png', { type: 'image/png' })); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, png.toString('base64'));
  await page.waitForTimeout(600); await idle(page);
  ok('A paste with focus on a chip still scans', reqs.length === nPaste + 1 && await page.evaluate(() => document.activeElement.name === 'mode'), String(reqs.length - nPaste));
  await scanBy(page, () => page.locator('.chip:has(input[value="part"])').click());

  // crop by drag
  await page.click('[data-act="crop"]');
  ok('A crop-go disabled, focus on preset', await page.locator('[data-act="crop-go"]').isDisabled() && await page.evaluate(() => document.activeElement.dataset.act === 'crop-preset'));
  const box = await page.locator('#shotWrap').boundingBox();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.25); await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.75, { steps: 5 }); await page.mouse.up();
  await page.screenshot({ path: path.join(OUT, 'n04-crop.png'), fullPage: true });
  await page.click('[data-act="crop-go"]'); await idle(page); await page.waitForSelector('.match');
  const bb2 = await page.evaluate(() => document.querySelector('#bbox').style.left);
  ok('A crop bbox remapped', Math.abs(parseFloat(bb2) - (25 + 20.83 * 0.5)) < 0.6, bb2);
  // crop by keyboard preset
  await page.click('[data-act="crop"]');
  await page.locator('[data-act="crop-preset"][data-i="r"]').press('Enter');
  ok('A preset enables crop-go and keeps focus', await page.locator('[data-act="crop-go"]').isEnabled() && await page.evaluate(() => document.activeElement.dataset.i === 'r'));
  // change mode while cropping then cancel -> rescans with new mode
  await page.locator('.chip:has(input[value="fig"])').click();
  const nBefore = reqs.length;
  await page.click('[data-act="crop-cancel"]'); await idle(page); await page.waitForSelector('.match');
  ok('A crop-cancel after mode change rescans', reqs.length === nBefore + 1 && last().url.endsWith('/predict/figs/'));

  // errors
  apiMode = 'fail'; await page.click('[data-act="crop-clear"]'); await page.waitForSelector('.errbox');
  ok('A network error text', (await page.locator('.errbox').textContent()).includes('連不上辨識服務'));
  apiMode = '500'; await page.click('[data-act="rescan"]'); await page.waitForFunction(() => /503/.test(document.querySelector('#results').textContent));
  await page.waitForFunction(() => /沒掃成功/.test(document.querySelector('#sr').textContent), null, { timeout: 3000 }).catch(() => {});
  ok('A 503 text + announced', /沒掃成功/.test(await page.locator('#sr').textContent()), await page.locator('#sr').textContent());
  apiMode = 'empty'; await page.click('[data-act="rescan"]'); await page.waitForFunction(() => /找不到符合的項目/.test(document.querySelector('#results').textContent));
  ok('A empty text mentions catalogue', /資料庫可能還沒收錄/.test(await page.locator('#results').textContent()));
  apiMode = 'ok';
  await pick(page); await page.waitForSelector('.match'); await idle(page);
  ok('A file upload scan', true);
  await page.setInputFiles('#file', { name: 'bad.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('nope') });
  await page.waitForFunction(() => /讀得懂的圖片/.test(document.querySelector('#toastMsg').textContent));
  ok('A bad image toast, stage not stuck busy', await page.evaluate(() => !document.querySelector('#stage').classList.contains('busy')));

  /* ---------- B. collection ---------- */
  await page.click('a[data-tab="collection"]'); await page.waitForSelector('.grid .item');
  ok('B items', await page.locator('.grid .item').count() === 3);
  ok('B summary', (await page.locator('#colSummary').textContent()).startsWith('3 種・共 4 件'), await page.locator('#colSummary').textContent());
  ok('B backup hint', /還沒有備份過/.test(await page.locator('#backupHint').textContent()));
  await page.locator('.item [data-act="inc"]').first().focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Enter');
  ok('B inc keeps focus (2 presses = +2)', await page.evaluate(() => document.activeElement.dataset.act === 'inc') && (await page.locator('.item output').first().textContent()) === '3', await page.locator('.item output').first().textContent());
  await page.locator('.item .open').first().click(); await page.waitForSelector('#dlgItem[open]');
  await page.fill('#iPrice', '120.5'); await page.fill('#iNote', '缺<配件>, "引號"\u0007'); await page.selectOption('#iCond', 'N');
  await page.screenshot({ path: path.join(OUT, 'n06-edit.png') });
  await page.waitForTimeout(450); await page.mouse.click(5, 5);
  ok('B backdrop click does not discard edit form', await page.locator('#dlgItem[open]').count() === 1 && (await page.inputValue('#iPrice')) === '120.5');
  await page.click('#formItem button[type="submit"]');
  ok('B dialog closed + focus back on card', await page.locator('#dlgItem[open]').count() === 0 && await page.evaluate(() => document.activeElement.dataset.act === 'edit'));
  // typing something that is not a number into the price must not silently clear it
  await page.locator('.item .open').first().click(); await page.waitForSelector('#dlgItem[open]');
  await page.locator('#iPrice').focus(); await page.keyboard.press('Control+A'); await page.keyboard.type('12e');
  await page.click('#formItem button[type="submit"]');
  ok('B non-numeric price is rejected, not saved as blank', await page.locator('#dlgItem[open] #itemErr:not([hidden])').count() === 1 && (await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')).find(r => r.price === 120.5))) != null);
  // delete from the edit dialog asks first; cancelling keeps the dialog and what was typed
  await page.fill('#iNote', 'typed but not saved');
  await page.click('#btnItemDelete'); await askClick(page, 1);
  ok('B cancel delete keeps the edit dialog and its input', await page.locator('#dlgItem[open]').count() === 1 && (await page.inputValue('#iNote')) === 'typed but not saved' && await page.locator('.grid .item').count() === 3);
  await page.click('#dlgItem [data-act="close-dlg"]');
  await page.click('#colToolbar [data-act="manual"]');
  await page.fill('#iName', 'Dup'); await page.fill('#iId', 'sw0001a'); await page.click('#formItem button[type="submit"]');
  ok('B duplicate rejected', await page.locator('#itemErr').isVisible());
  await page.fill('#iId', '75192-1'); await page.selectOption('#iType', 'set'); await page.fill('#iName', '=HYPERLINK("http://x","Big Ship")'); await page.fill('#iPrice', '25000'); await page.fill('#iCat', 'Star Wars');
  await page.click('#formItem button[type="submit"]');
  ok('B manual added', await page.locator('.grid .item').count() === 4);
  await page.fill('#q', 'big'); ok('B search', await page.locator('.grid .item').count() === 1);
  await page.fill('#q', ''); await page.selectOption('#fType', 'part'); ok('B type filter', await page.locator('.grid .item').count() === 1);
  await page.selectOption('#fType', ''); await page.selectOption('#fSort', 'price');
  ok('B sort by price', (await page.locator('.grid .item .nm').first().textContent()).includes('Big Ship'));
  ok('B summary wording', /已填單價的合計 NT\$25,361\.5（2 種未填）/.test(await page.locator('#colSummary').textContent()), await page.locator('#colSummary').textContent());
  await page.screenshot({ path: path.join(OUT, 'n07-collection.png'), fullPage: true });

  // exports
  const grab = async act => { await page.click('#colToolbar [data-act="export"]'); const [d] = await Promise.all([page.waitForEvent('download'), page.click(`[data-act="${act}"]`)]); const p = path.join(OUT, 'dl-' + act + path.extname(d.suggestedFilename())); await d.saveAs(p); await page.waitForSelector('#dlgExport:not([open])', { state: 'attached' }); return fs.readFileSync(p, 'utf8'); };
  const csv = await grab('exp-csv'); const xml = await grab('exp-xml'); const json = await grab('exp-json');
  const today = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  ok('B csv bom/quotes/rows', csv.charCodeAt(0) === 0xFEFF && csv.includes('"缺<配件>, ""引號"""') && csv.split('\r\n').length === 6);
  ok('B csv formula neutralised', csv.includes(`"'=HYPERLINK(""http://x"",""Big Ship"")"`), csv.split('\r\n').find(l => l.includes('HYPERLINK')));
  ok('B csv local date', csv.includes(',' + today + '\r\n'));
  ok('B xml', xml.includes('<ITEMTYPE>M</ITEMTYPE><ITEMID>sw0001a</ITEMID>') && xml.includes('<ITEMTYPE>S</ITEMTYPE><ITEMID>75192-1</ITEMID>') && xml.includes('&lt;配件&gt;') && !/\u0007/.test(xml) && (xml.match(/<ITEM>/g) || []).length === 4);
  ok('B json', JSON.parse(json).collection.length === 4);
  ok('B toast visible after export (dialog closed)', /已開始下載/.test(await page.locator('#toastMsg').textContent()) && await page.locator('#toast').isVisible());
  ok('B backup hint cleared after json export', (await page.locator('#backupHint').textContent()) === '');
  fs.writeFileSync(path.join(OUT, 'backup.json'), json);
  await page.click('#colToolbar [data-act="export"]'); await page.screenshot({ path: path.join(OUT, 'n08-export.png') });
  await page.click('#dlgExport [data-act="close-dlg"]');

  // stats / history
  await page.click('a[data-tab="stats"]'); await page.waitForSelector('.tiles');
  const tiles = await page.locator('.tile .v').allTextContents();
  ok('B stats tiles', tiles[0] === '7' && tiles[1] === '4', tiles.join('|'));
  await page.screenshot({ path: path.join(OUT, 'n09-stats.png'), fullPage: true });
  await page.click('a[data-tab="history"]'); await page.waitForSelector('.hist li');
  const hn = await page.locator('.hist li').count();
  ok('B history rows', hn >= 5, String(hn));
  await page.locator('.hist button').first().click(); await page.waitForSelector('.match');
  ok('B history opens, no crop btn', await page.locator('[data-act="crop"]').count() === 0 && (await page.locator('#viewTitle').textContent()) === '掃描');
  await page.waitForFunction(() => /已開啟紀錄/.test(document.querySelector('#sr').textContent), null, { timeout: 2000 }).catch(() => {});
  ok('B history open moves focus to the result and announces it', await page.evaluate(() => document.activeElement.id === 'resHead') && /已開啟紀錄/.test(await page.locator('#sr').textContent()), await page.evaluate(() => document.activeElement.tagName + '#' + document.activeElement.id));

  // history tab refreshes when a scan finishes in background
  apiDelay = 800; fakeItems = [item('new001', 'Fresh Item', 0.9)];
  await pick(page); await page.waitForFunction(() => document.querySelector('#stage').classList.contains('busy'));
  await page.click('a[data-tab="history"]'); await page.waitForTimeout(1300);
  ok('B history refreshed after background scan', (await page.locator('.hist .nm').first().textContent()) === 'Fresh Item');
  reset();

  // import: merge, garbage, huge timestamps, currency
  await page.click('a[data-tab="collection"]');
  await page.click('#colToolbar [data-act="export"]');
  await page.setInputFiles('#importFile', path.join(OUT, 'backup.json'));
  await page.waitForSelector('#dlgAsk[open]');
  ok('B ask: named dialog, focus on 取消', await page.evaluate(() => document.querySelector('#dlgAsk').getAttribute('aria-labelledby') === 'askMsg' && document.activeElement.textContent === '取消'));
  await page.screenshot({ path: path.join(OUT, 'n12-ask.png') });
  await askClick(page, 0);
  ok('B merge keeps 4', await page.locator('.grid .item').count() === 4);
  const evil = { currency: 'US$', collection: [
    { id: 'x1', type: 'constructor', name: 'Proto', qty: 2, addedAt: 9e18, img: 'https://evil.example/pixel.png', url: 'https://evil.example/phish' },
    { id: 'x1', type: 'constructor', name: 'Proto dup', qty: 3 },
    { id: 'x2', type: 'fig', name: '<img src=x onerror=window.__xss=1>', qty: 'abc', price: -5, note: { a: 1 } },
    null, 5, 'str', { id: { toString: 1 } } ] };
  await page.click('#colToolbar [data-act="export"]');
  await page.setInputFiles('#importFile', { name: 'evil.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(evil)) });
  await askClick(page, 1);
  await page.waitForFunction(() => /已還原/.test(document.querySelector('#toastMsg').textContent));
  col = await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')));
  ok('B hostile import sanitised', col.length === 2 && col[0].type === 'other' && col[0].qty === 5 && col[0].img === '' && col[0].url === '' && col[0].addedAt < 8.64e15 && col[1].qty === 1 && col[1].price === null && col[1].note === '', JSON.stringify(col.map(r => [r.id, r.type, r.qty, r.img, r.url])));
  ok('B no xss, no request to foreign image host', await page.evaluate(() => !window.__xss) && !reqs.some(r => /evil\.example/.test(r.url)));
  ok('B currency adopted on replace', (await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.settings')).currency)) === 'US$');
  await page.click('#colToolbar [data-act="export"]');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('[data-act="exp-csv"]')]);
  ok('B csv export survives odd timestamps', !!(await d2.path()));

  // copy / paste backup
  await ctx.grantPermissions(['camera', 'clipboard-read', 'clipboard-write']);
  await page.click('#colToolbar [data-act="export"]'); await page.click('[data-act="exp-copy"]');
  await page.waitForFunction(() => /已複製/.test(document.querySelector('#exportMsg').textContent));
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  await page.click('[data-act="imp-paste"]'); await page.waitForSelector('#dlgPaste[open]');
  await page.fill('#pasteText', 'not json'); await page.click('#formPaste button[type="submit"]');
  await page.waitForSelector('#dlgPaste[open] #pasteErr:not([hidden])');
  ok('B paste restore rejects garbage', /不是有效的備份/.test(await page.locator('#pasteErr').textContent()));
  await page.fill('#pasteText', clip); await page.click('#formPaste button[type="submit"]');
  await askClick(page, 0);
  ok('B paste restore merges', await page.locator('.grid .item').count() === 2);

  // dec at 1 confirms, cancel keeps, confirm removes, undo restores
  await page.fill('#q', 'x2');
  ok('B dec at qty 1 is labelled as remove', (await page.locator('.item [data-act="dec"]').getAttribute('aria-label')) === '從收藏移除');
  await page.click('.item [data-act="dec"]'); await askClick(page, 1);
  ok('B cancel keeps item', await page.locator('.grid .item').count() === 1);
  await page.click('.item [data-act="dec"]'); await askClick(page, 0);
  ok('B confirm removes', await page.locator('.grid .item').count() === 0);
  ok('B focus not lost after removing the only match', await page.evaluate(() => document.activeElement !== document.body), await page.evaluate(() => document.activeElement.tagName + '#' + document.activeElement.id));
  await page.locator('#toastAct').focus(); await page.waitForTimeout(9000);
  ok('B undo toast stays while its button has focus', await page.locator('#toast').isVisible());
  await page.keyboard.press('Enter');
  ok('B undo remove', await page.locator('.grid .item').count() === 1);
  ok('B focus lands on the restored card', await page.evaluate(() => document.activeElement.dataset.act === 'edit' && /x2$/.test(document.activeElement.dataset.key)), await page.evaluate(() => document.activeElement.tagName + ' ' + (document.activeElement.dataset.key || '')));
  await page.fill('#q', '');
  await page.locator('.item [data-act="dec"]').first().click(); await page.waitForTimeout(100);
  if (await page.locator('#dlgAsk[open]').count()) await askClick(page, 0);

  // double-tap on 匯出／匯入 must not fire whatever appears under the finger
  const eb = await page.locator('#colToolbar [data-act="export"]').boundingBox(); let dl = 0; const onDl = () => dl++; page.on('download', onDl);
  await page.waitForTimeout(520);
  await page.mouse.click(eb.x + eb.width / 2, eb.y + eb.height / 2); await page.waitForTimeout(110); await page.mouse.click(eb.x + eb.width / 2, eb.y + eb.height / 2);
  await page.waitForTimeout(600);
  ok('B double-tap on export opens the dialog and nothing else', await page.locator('#dlgExport[open]').count() === 1 && dl === 0, 'downloads ' + dl);
  page.off('download', onDl);
  await page.click('#dlgExport [data-act="close-dlg"]');
  // id cut in the middle of an emoji: card still opens, CSV still exports
  await page.click('#colToolbar [data-act="manual"]'); await page.fill('#iId', 'a'.repeat(59) + '\u{1F600}'); await page.selectOption('#iType', 'fig'); await page.click('#formItem button[type="submit"]');
  await page.fill('#q', 'aaaa'); await page.locator('.item .open').first().click();
  ok('B item whose id was cut inside an emoji still opens', await page.locator('#dlgItem[open]').count() === 1 && (await page.inputValue('#iId')) === 'a'.repeat(59));
  await page.click('#dlgItem [data-act="close-dlg"]'); await page.fill('#q', '');
  await page.click('#colToolbar [data-act="export"]');
  const [d3] = await Promise.all([page.waitForEvent('download'), page.click('[data-act="exp-csv"]')]);
  ok('B CSV exports with that item present', !!(await d3.path()));
  // bidi override characters are stripped
  await page.click('#colToolbar [data-act="export"]'); await page.click('[data-act="imp-paste"]'); await page.waitForSelector('#dlgPaste[open]');
  await page.fill('#pasteText', JSON.stringify({ collection: [{ id: 'sw\u202E0009', name: 'Droid \u202E', type: 'other', qty: 1 }] })); await page.click('#formPaste button[type="submit"]');
  await askClick(page, 1);
  await page.waitForFunction(() => /已還原/.test(document.querySelector('#toastMsg').textContent));
  col = await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')));
  ok('B bidi control characters removed on import', col.length === 1 && col[0].id === 'sw0009' && col[0].name === 'Droid', JSON.stringify(col.map(r => [r.id, r.name])));
  // XML with nothing exportable: a message, not an empty file
  let dl2 = 0; const onDl2 = () => dl2++; page.on('download', onDl2);
  await page.click('#colToolbar [data-act="export"]'); await page.click('[data-act="exp-xml"]'); await page.waitForTimeout(400);
  ok('B XML export with only 其他 items explains instead of saving an empty file', dl2 === 0 && /沒有東西可以匯出/.test(await page.locator('#exportMsg').textContent()) && await page.locator('#dlgExport[open]').count() === 1);
  page.off('download', onDl2);
  await page.click('#dlgExport [data-act="close-dlg"]');
  await page.click('#colToolbar [data-act="export"]'); await page.setInputFiles('#importFile', path.join(OUT, 'backup.json')); await askClick(page, 1);
  await page.waitForFunction(() => /已還原/.test(document.querySelector('#toastMsg').textContent));
  await page.locator('.item [data-act="dec"]').nth(1).click(); await page.waitForTimeout(150); if (await page.locator('#dlgAsk[open]').count()) await askClick(page, 0);
  await page.locator('.item [data-act="dec"]').nth(1).click(); await page.waitForTimeout(150); if (await page.locator('#dlgAsk[open]').count()) await askClick(page, 0);
  await page.waitForFunction(() => document.querySelectorAll('.grid .item').length === 2, null, { timeout: 4000 }).catch(() => {});
  // settings
  await page.click('[data-act="settings"]'); await page.click('[data-act="api-test"]');
  await page.waitForFunction(() => /服務正常/.test(document.querySelector('#apiTestMsg').textContent));
  await page.fill('#sApi', 'ftp://x'); await page.click('#formSettings button[type="submit"]');
  ok('B bad api rejected', await page.locator('#setErr').isVisible());
  await page.screenshot({ path: path.join(OUT, 'n13-settings.png'), fullPage: true });
  await page.click('[data-act="api-reset"]'); await page.fill('#sCur', '$'); await page.click('#formSettings button[type="submit"]');
  const before = await page.evaluate(() => localStorage.getItem('mfs.collection'));
  const nBefore2 = JSON.parse(before).length;
  await page.reload(); await page.click('a[data-tab="collection"]'); await page.waitForSelector('.grid .item');
  ok('B persists after reload', nBefore2 >= 1 && await page.locator('.grid .item').count() === nBefore2 && (await page.evaluate(() => localStorage.getItem('mfs.collection'))) === before, String(nBefore2));

  /* ---------- C. robustness ---------- */
  // hash with inherited key, garbage storage
  await page.goto(URL0 + '#constructor'); await page.waitForTimeout(150);
  ok('C odd hash falls back to the start page, 搜尋', (await page.locator('#viewTitle').textContent()) === '搜尋' && await page.evaluate(() => !document.querySelector('#view-search').hidden && document.querySelector('#view-scan').hidden &&
    Array.from(document.querySelectorAll('.tabbar a[aria-current]')).map(a => a.dataset.tab + '=' + a.getAttribute('aria-current')).join() === 'search=page'), await page.locator('#viewTitle').textContent());
  for (const [k, v] of [['collection', '{"a":1}'], ['collection', '"x"'], ['collection', '[null,5,{"id":{}}]'], ['history', '{"x":1}'], ['history', '[{"items":"no"},7]'], ['settings', '[1,2]'], ['settings', '{"mode":"constructor","api":"javascript:1","currency":{}}'],
    ['settings', '{"lastBackupAt":{"toString":1}}'], ['settings', '{"api":{"toString":1},"changedAt":{"valueOf":1}}'],
    ['history', '[{"at":1,"items":[{"id":"a1","name":"A","type":{"toString":1}}]}]'], ['history', '[{"at":{"toString":1},"items":[{"id":"a1","type":"fig"}]}]'],
    ['collection', '[{"id":"q1","type":"fig","qty":{"toString":1},"price":{"valueOf":1},"addedAt":{"toString":1}}]']]) {
    await page.evaluate(([k, v]) => localStorage.setItem('mfs.' + k, v), [k, v]);
    await page.reload(); await page.waitForTimeout(100);
    for (const t of ['collection', 'stats', 'history', 'search', 'scan']) { await page.click(`a[data-tab="${t}"]`); await page.waitForTimeout(40); }
  }
  ok('C garbage storage does not break startup', (await page.locator('#viewTitle').textContent()) === '掃描' && errors.length === 0, errors.join(' | '));
  await page.click('[data-act="settings"]');
  ok('C settings still open after poisoned storage', await page.locator('#dlgSettings[open]').count() === 1);
  await page.click('#dlgSettings [data-act="close-dlg"]');
  await page.evaluate(() => localStorage.clear()); await page.reload();

  // oversized API response keeps history
  fakeItems = [item('big1', 'N'.repeat(400000), 0.9, { category: 'C'.repeat(300000) })];
  await pick(page); await page.waitForSelector('.match'); await idle(page);
  const hist = await page.evaluate(() => localStorage.getItem('mfs.history'));
  ok('C oversized fields capped', hist.length < 20000 && JSON.parse(hist)[0].items[0].name.length === 200, hist.length);
  reset();

  // long category at 320px must not overflow
  const nctx = await mk({ viewport: { width: 320, height: 640 } }); const np = await nctx.newPage(); watch(np);
  fakeItems = [item('sw0001a', 'A fairly long minifigure name that wraps', 0.9, { category: 'Star Wars / Star Wars Legends / Star Wars The Old Republic / Extra Long Category Name' })];
  await openScan(np); await pick(np); await np.waitForSelector('.match'); await idle(np);
  ok('C no horizontal overflow at 320px', await np.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), await np.evaluate(() => document.documentElement.scrollWidth));
  await np.click('.match [data-act="add"]'); await np.screenshot({ path: path.join(OUT, 'n20-320.png'), fullPage: true });
  const small = await np.evaluate(() => Array.from(document.querySelectorAll('button, .chip span, select, a.btn')).filter(e => e.getClientRects().length && (e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5)).map(e => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 12) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)));
  ok('C touch targets >= 44px on scan view', small.length === 0, small.join(', '));
  await np.click('a[data-tab="collection"]');
  const small2 = await np.evaluate(() => Array.from(document.querySelectorAll('main button, main select')).filter(e => e.getClientRects().length && (e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5)).map(e => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 12) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height)));
  ok('C touch targets >= 44px on collection view', small2.length === 0, small2.join(', '));
  // owned alternatives keep a readable name column on a narrow phone
  await np.click('a[data-tab="scan"]'); fakeItems = [item('sw0001a', 'Top', 0.9), item('sw0002', 'Minifigure Straight Arm Standard', 0.6), item('sw0003', 'Another Standard Minifigure', 0.55)];
  await scanBy(np, () => pick(np)); await np.click('.alt [data-act="add"] >> nth=0'); await np.click('.alt [data-act="add"] >> nth=1');
  const nmw = await np.evaluate(() => Math.min.apply(null, Array.from(document.querySelectorAll('.alt .nm')).map(e => e.getBoundingClientRect().width)));
  ok('C alternative names keep their width after adding (320px)', nmw >= 100 && /已有 1/.test(await np.locator('.alt .sub').first().textContent()), Math.round(nmw) + 'px');
  // toast must not cover the last row of buttons when scrolled to the bottom
  await np.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await np.waitForTimeout(100);
  const tb = await np.locator('#toast').boundingBox(), rb = await np.locator('[data-act="retake"]').boundingBox();
  ok('C toast does not cover the retake button at the bottom of the page', tb && rb && (rb.y + rb.height <= tb.y || rb.y >= tb.y + tb.height), tb && rb ? 'retake ' + Math.round(rb.y) + '-' + Math.round(rb.y + rb.height) + ' toast ' + Math.round(tb.y) + '-' + Math.round(tb.y + tb.height) : 'missing');
  await np.waitForTimeout(400); await np.locator('#toastMsg').fastClick();
  ok('C tapping the toast message dismisses it', !(await np.locator('#toast').isVisible()));
  // wide photo keeps its proportions
  const wide = Buffer.from(await np.evaluate(() => { const c = document.createElement('canvas'); c.width = 1600; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#39c'; g.fillRect(0, 0, 1600, 400); g.fillStyle = '#fc0'; g.beginPath(); g.arc(800, 200, 150, 0, 7); g.fill(); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await scanBy(np, () => np.setInputFiles('#file', { name: 'wide.png', mimeType: 'image/png', buffer: wide }));
  await np.waitForFunction(() => { const i = document.querySelector('#shotImg'); return i.complete && i.naturalWidth > 0; });
  const ib = await np.locator('#shotImg').boundingBox();
  ok('C wide photo is not stretched', Math.abs(ib.width / ib.height - 4) < 0.1 && ib.width <= 288.5, Math.round(ib.width) + 'x' + Math.round(ib.height));
  await np.screenshot({ path: path.join(OUT, 'n21-wide.png') });
  // 10 candidates from the service: the same 8 on screen, in the announcement and in history
  fakeItems = Array.from({ length: 10 }, (_, i) => item('c' + i, 'Cand ' + i, 0.9 - i * 0.03));
  await scanBy(np, () => pick(np));
  await np.waitForFunction(() => /找到/.test(document.querySelector('#sr').textContent));
  const shown = 1 + await np.locator('.alt').count(), said = await np.locator('#sr').textContent();
  await np.click('a[data-tab="history"]'); await np.waitForSelector('.hist li'); await np.locator('.hist button').first().click(); await np.waitForSelector('.match');
  const again = 1 + await np.locator('.alt').count();
  ok('C candidate count is the same on screen, announced and in history', shown === 8 && /找到 8 個/.test(said) && again === 8, shown + ' / ' + said.slice(0, 12) + ' / ' + again);
  // low-score entry reopened from history: no tips that cannot be followed
  fakeItems = [item('low1', 'Low score', 0.55)]; await np.click('[data-act="retake"]'); await scanBy(np, () => pick(np));
  await np.click('a[data-tab="history"]'); await np.waitForSelector('.hist li'); await np.locator('.hist button').first().click(); await np.waitForSelector('.match');
  const rt = await np.locator('#results').textContent();
  ok('C reopened low-score entry does not suggest cropping', !/框選範圍重掃/.test(rt) && /之前的紀錄/.test(rt));
  // clearing history also clears the entry open on the scan tab
  await np.click('a[data-tab="history"]'); await np.click('[data-act="hist-clear"]'); await askClick(np, 0);
  await toScan(np); await np.waitForTimeout(150);
  ok('C clearing history closes the entry open on the scan tab', await np.locator('#stage').getAttribute('data-state') === 'idle' && await np.locator('.match').count() === 0);
  await nctx.close(); reset();

  // storage failure is reported, not masked by a success toast
  const fctx = await mk(); const fp = await fctx.newPage(); watch(fp);
  await fp.addInitScript(() => { const orig = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (window.__failStore && String(k).indexOf('mfs.collection') === 0) throw new DOMException('quota', 'QuotaExceededError'); return orig.call(this, k, v); }; });
  await openScan(fp); await pick(fp); await fp.waitForSelector('.match'); await idle(fp);
  await fp.evaluate(() => { window.__failStore = true; });
  await fp.click('.match [data-act="add"]');
  ok('C failed save is reported', /沒有存成功/.test(await fp.locator('#toastMsg').textContent()), await fp.locator('#toastMsg').textContent());
  await fctx.close();
  const bctx = await mk(); const bp = await bctx.newPage(); watch(bp);
  await bp.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('blocked', 'SecurityError'); }; });
  await openScan(bp);
  for (let i = 0; i < 4; i++) { fakeItems = [item('n' + i, 'Scan ' + i, 0.9)]; await scanBy(bp, () => pick(bp)); }
  await bp.click('a[data-tab="history"]'); await bp.waitForSelector('#view-history:not([hidden])'); await bp.waitForTimeout(100);
  ok('C with storage blocked the session history is kept', await bp.locator('.hist li').count() === 4, String(await bp.locator('.hist li').count()));
  await bp.click('[data-act="settings"]'); await bp.fill('#sCur', 'US$'); await bp.click('#formSettings button[type="submit"]');
  ok('C failed settings save is reported', /設定沒有存成功/.test(await bp.locator('#toastMsg').textContent()), await bp.locator('#toastMsg').textContent());
  await bctx.close(); reset();
  // wipe while a scan is in flight must not write history back
  const wctx = await mk(); const wp = await wctx.newPage(); watch(wp);
  await openScan(wp); await scanBy(wp, () => pick(wp)); await wp.click('.match [data-act="add"]');
  apiDelay = 900; await pick(wp); await wp.waitForFunction(() => document.querySelector('#stage').classList.contains('busy'));
  await wp.click('[data-act="settings"]'); await wp.click('[data-act="wipe"]'); await askClick(wp, 0);
  await wp.waitForLoadState('load'); await wp.waitForTimeout(1500);
  ok('C wipe during a scan leaves nothing behind', await wp.evaluate(() => Object.keys(localStorage).filter(k => k.indexOf('mfs.') === 0).length) === 0, await wp.evaluate(() => Object.keys(localStorage).join(',')));
  await wctx.close(); reset();
  // long unbroken name: undo stays on screen
  const tctx0 = await mk({ viewport: { width: 320, height: 640 } }); const tp = await tctx0.newPage(); watch(tp);
  fakeItems = [item('long1', 'https://www.bricklink.com/v2/catalog/catalogitem.page?M=sw0001a', 0.9)];
  await openScan(tp); await scanBy(tp, () => pick(tp)); await tp.click('.match [data-act="add"]');
  const ub = await tp.locator('#toastAct').boundingBox();
  ok('C undo button stays on screen with a long unbroken name', ub && ub.x >= 0 && ub.x + ub.width <= 320, ub ? Math.round(ub.x) + '-' + Math.round(ub.x + ub.width) : 'none');
  await tctx0.close(); reset();

  // two tabs stay in sync
  const tctx = await mk(); const a = await tctx.newPage(), b = await tctx.newPage(); watch(a); watch(b);
  await openScan(a); await b.goto(URL0 + '#collection');
  await pick(a); await a.waitForSelector('.match'); await idle(a);
  await a.click('.match [data-act="add"]'); await a.click('.alt [data-act="add"] >> nth=0');
  await b.waitForSelector('.grid .item');
  await b.click('#colToolbar [data-act="manual"]'); await b.fill('#iName', 'From B'); await b.fill('#iId', 'b1'); await b.click('#formItem button[type="submit"]');
  await a.waitForTimeout(200);
  const both = await a.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')).map(r => r.id).sort().join(','));
  ok('C two tabs do not overwrite each other', both === 'b1,sw0001a,sw0002', both);
  await tctx.close();

  /* ---------- D. camera races ---------- */
  const cctx = await mk(); const cp = await cctx.newPage(); watch(cp);
  await cp.addInitScript(() => {
    const md = navigator.mediaDevices, orig = md.getUserMedia.bind(md); window.__streams = [];
    md.getUserMedia = async c => { await new Promise(r => setTimeout(r, window.__gumDelay || 0)); const s = await orig(c); window.__streams.push(s); return s; };
    window.__live = () => window.__streams.filter(s => s.getTracks().some(t => t.readyState === 'live')).length;
  });
  await openScan(cp);
  await cp.evaluate(() => { window.__gumDelay = 700; });
  await cp.click('[data-act="cam-start"]'); await cp.waitForTimeout(100);
  await cp.click('a[data-tab="collection"]'); await cp.waitForTimeout(1200);
  ok('D camera does not turn on after leaving the scan tab', await cp.evaluate(() => window.__live() === 0 && !document.querySelector('#video').srcObject));
  await toScan(cp);
  ok('D stage back to idle', await cp.locator('#stage').getAttribute('data-state') === 'idle');
  await cp.click('[data-act="cam-start"]'); await cp.waitForTimeout(100);
  await pick(cp); await cp.waitForSelector('.match'); await cp.waitForTimeout(1200);
  ok('D photo picked while camera was starting survives', await cp.locator('#stage').getAttribute('data-state') === 'shot' && await cp.locator('.match').count() === 1 && await cp.evaluate(() => window.__live() === 0));
  await cp.click('[data-act="retake"]');
  ok('D retake without a working camera returns to idle', await cp.locator('#stage').getAttribute('data-state') === 'idle');
  await cp.click('[data-act="cam-start"]'); await cp.waitForSelector('#stage[data-state="live"]', { timeout: 5000 });
  // stale "辨識中" must never be announced after a result
  await cp.evaluate(() => { window.__gumDelay = 0; });
  await cp.fastClick('[data-act="cam-flip"]'); await cp.fastClick('[data-act="cam-flip"]'); await cp.fastClick('[data-act="cam-flip"]');
  await cp.waitForTimeout(1500);
  ok('D rapid flips leave exactly one live stream', await cp.evaluate(() => window.__live()) === 1, String(await cp.evaluate(() => window.__live())));
  await cp.evaluate(() => document.querySelector('#video').srcObject.getVideoTracks()[0].dispatchEvent(new Event('ended')));
  ok('D camera taken away: back to idle with a message', await cp.locator('#stage').getAttribute('data-state') === 'idle' && /相機被中斷/.test(await cp.locator('#camMsg').textContent()) && await cp.evaluate(() => !document.querySelector('#video').srcObject));
  await cp.click('[data-act="cam-start"]'); await cp.waitForSelector('#stage[data-state="live"]');
  const sb = await cp.locator('.shutter').boundingBox(); const nShot = reqs.length;
  await cp.waitForTimeout(520);
  await cp.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2); await cp.waitForTimeout(120); await cp.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2);
  await cp.waitForSelector('.match'); await cp.waitForTimeout(700);
  ok('D double-tap on the shutter does not change the type', await cp.evaluate(() => document.querySelector('input[name="mode"]:checked').value) === 'auto' && reqs.length === nShot + 1 && last().url.endsWith('/predict/'), (await cp.evaluate(() => document.querySelector('input[name="mode"]:checked').value)) + ' ' + (reqs.length - nShot));
  ok('D shoot after flips works, camera off', await cp.evaluate(() => window.__live()) === 0);
  await cctx.close();

  /* ---------- E. looks ---------- */
  const st = await ctx.storageState();
  const dctx = await mk({ colorScheme: 'dark', storageState: st }); const dp = await dctx.newPage();
  await openScan(dp); await pick(dp); await dp.waitForSelector('.match'); await idle(dp); await dp.click('.match [data-act="add"]'); await dp.click('.alt [data-act="add"] >> nth=0');
  await dp.screenshot({ path: path.join(OUT, 'n14-dark-result.png'), fullPage: true });
  await dp.click('a[data-tab="collection"]'); await dp.waitForSelector('.grid'); await dp.locator('.item [data-act="inc"]').first().focus();
  await dp.screenshot({ path: path.join(OUT, 'n15-dark-collection.png'), fullPage: true });
  const lctx = await mk({ viewport: { width: 844, height: 390 } }); const lp = await lctx.newPage();
  await openScan(lp); await lp.click('[data-act="cam-start"]'); await lp.waitForSelector('#stage[data-state="live"]');
  const sh = await lp.locator('.shutter').boundingBox();
  // the round scan button stands 32 px out of the bar, in the middle like the shutter: the shutter has to end above that button
  const btnTop = () => lp.evaluate(() => Math.round(document.querySelector('.tabbar a.scan').getBoundingClientRect().top));
  ok('E landscape: shutter reachable above the tab bar', await btnTop() === 390 - 58 - 32 && sh.y + sh.height <= 390 - 58 - 32 + 1, Math.round(sh.y + sh.height) + ' vs ' + (390 - 58 - 32) + ' (round button from ' + await btnTop() + ')');
  await lp.screenshot({ path: path.join(OUT, 'n17-landscape.png') });
  for (const [w, h] of [[844, 340], [667, 325], [812, 325]]) {
    await lp.setViewportSize({ width: w, height: h }); await lp.waitForTimeout(150);
    const b = await lp.locator('.shutter').boundingBox();
    ok('E short landscape ' + w + 'x' + h + ': shutter above the tab bar', await btnTop() === h - 58 - 32 && b.y + b.height <= h - 58 - 32 + 1, Math.round(b.y + b.height) + ' vs ' + (h - 58 - 32) + ' (round button from ' + await btnTop() + ')');
    if (h === 340) await lp.screenshot({ path: path.join(OUT, 'n18-landscape-short.png') });
  }


  {
  /* ---------- F. final-check fixes ---------- */
  reset();
  for (const [w, h] of [[360, 640], [320, 568], [390, 844]]) {
    const x = await mk({ viewport: { width: w, height: h }, hasTouch: true }); const q = await x.newPage(); watch(q);
    fakeItems = [item('sw0001a', 'Minifigure, Utensil Lightsaber Hilt with Trans-Neon Green Blade and a Very Long Descriptive Catalogue Name That Runs On And On Here', 0.9)];
    await openScan(q); await scanBy(q, () => pick(q)); await q.click('.match [data-act="add"]');
    await q.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await q.waitForTimeout(120);
    const t = await q.locator('#toast').boundingBox(), r = await q.locator('[data-act="retake"]').boundingBox();
    const hit = await q.evaluate(b => { const e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height - 4); return !!(e && e.closest('[data-act="retake"]')); }, r);
    ok('F ' + w + 'px: long-name toast sits at the top, clear of the retake row', t && r && t.y < 40 && t.y + t.height <= r.y && hit, t && r ? 'toast ' + Math.round(t.y) + '-' + Math.round(t.y + t.height) + ' retake ' + Math.round(r.y) + '-' + Math.round(r.y + r.height) : 'missing');
    ok('F ' + w + 'px: toast stays inside the screen', t.x >= 0 && t.x + t.width <= w && t.y + t.height < h / 2, Math.round(t.x) + '-' + Math.round(t.x + t.width) + ' h' + Math.round(t.height));
    await q.touchscreen.tap(r.x + r.width / 2, r.y + r.height - 6); await q.waitForTimeout(300);
    ok('F ' + w + 'px: one tap on the lower half of retake works while the toast is up', await q.locator('#stage').getAttribute('data-state') !== 'shot');
    await x.close();
  }
  reset();
  const fx = await mk(); const f = await fx.newPage(); watch(f);
  await openScan(f); await scanBy(f, () => pick(f));
  // a fresh toast ignores the second tap of a double tap
  await f.click('.match [data-act="add"]'); await f.locator('#toastAct').fastClick(); await f.waitForTimeout(100);
  ok('F undo ignores a tap in the first instant after the toast appears', await f.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection') || '[]').length) === 1 && await f.locator('#toast').isVisible());
  // tapping the toast padding closes it, undo keeps its own action
  const fb = await f.locator('#toast').boundingBox();
  await f.waitForTimeout(450); await f.mouse.click(fb.x + 5, fb.y + 5);
  ok('F tapping the edge of the toast dismisses it', !(await f.locator('#toast').isVisible()) && await f.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection') || '[]').length) === 1);
  await f.click('.match [data-act="add"]'); await f.waitForTimeout(450); await f.locator('#toastAct').fastClick();
  ok('F undo still works after that instant', await f.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection') || '[]').find(r => r.id === 'sw0001a').qty) === 1);
  // device clock moved back: taps still work
  await f.click('[data-act="settings"]'); await f.waitForSelector('#dlgSettings[open]'); await f.keyboard.press('Escape'); await f.waitForTimeout(200);
  await f.evaluate(() => { const n = Date.now.bind(Date); Date.now = () => n() - 300000; });
  await f.waitForTimeout(600); await f.locator('a[data-tab="collection"]').fastClick(); await f.waitForTimeout(150);
  ok('F taps keep working after the clock is moved back', await f.evaluate(() => location.hash) === '#collection', await f.evaluate(() => location.hash));
  await fx.close(); reset();

  // double tap on a history row must not act on the scan view underneath
  for (const gap of [150, 300]) {
    const hx = await mk({ hasTouch: true }); const hp = await hx.newPage(); watch(hp);
    await openScan(hp);
    for (let i = 0; i < 8; i++) { fakeItems = [item('h' + i, 'Hist ' + i, 0.9), item('g' + i, 'Other ' + i, 0.6)]; await scanBy(hp, () => pick(hp)); }
    const pagesBefore = hx.pages().length; let bad = '';
    for (const row of [2, 5, 7]) for (const fx2 of [0.2, 0.5, 0.8]) {
      await hp.click('a[data-tab="history"]'); await hp.waitForSelector('.hist li'); await hp.waitForTimeout(450);
      const rb2 = await hp.locator('.hist li').nth(row).boundingBox(); if (!rb2) continue;
      const px = rb2.x + rb2.width * fx2, py = rb2.y + rb2.height / 2;
      await hp.touchscreen.tap(px, py); await hp.waitForTimeout(gap); await hp.touchscreen.tap(px, py); await hp.waitForTimeout(350);
      const st2 = await hp.evaluate(() => ({ mode: document.querySelector('input[name="mode"]:checked').value, saved: (JSON.parse(localStorage.getItem('mfs.settings') || '{}').mode || 'auto'), col: JSON.parse(localStorage.getItem('mfs.collection') || '[]').length, hash: location.hash }));
      if (st2.mode !== 'auto' || st2.saved !== 'auto' || st2.col !== 0 || hx.pages().length !== pagesBefore) bad += ' row' + row + '@' + fx2 + ':' + JSON.stringify(st2) + ' pages ' + hx.pages().length;
      if (st2.hash !== '#scan') bad += ' row' + row + ' not opened';
    }
    ok('F double tap (' + gap + ' ms) on a history row only opens it', bad === '', bad);
    if (gap === 300) {
      // clearing history while an entry is open drops its picture too
      await hp.click('a[data-tab="history"]'); await hp.waitForSelector('.hist li'); await hp.locator('.hist button').first().click(); await hp.waitForSelector('#resHead');
      await hp.click('a[data-tab="history"]'); await hp.click('[data-act="hist-clear"]'); await askClick(hp, 0); await hp.waitForTimeout(200);
      await toScan(hp);
      ok('F cleared history leaves no picture behind', await hp.evaluate(() => !document.querySelector('#shotImg').getAttribute('src')) && await hp.locator('#stage').getAttribute('data-state') === 'idle');
    }
    await hx.close(); reset();
  }

  // direction marks are stripped from imported text
  const ix = await mk(); const ip = await ix.newPage(); watch(ip);
  await ip.addInitScript(() => { try { localStorage.setItem('mfs.collection', JSON.stringify([{ key: 'fig:x1', id: 'x\u200E1', name: 'Dro\u200Fid \u061CA', type: 'fig', qty: 1 }])); } catch (e) {} });
  await ip.goto(URL0 + '#collection'); await ip.waitForSelector('.item');
  const marks = await ip.evaluate(() => /[\u200E\u200F\u061C]/.test(document.querySelector('.grid').textContent));
  ok('F direction marks removed from stored names and ids', !marks && /Droid A/.test(await ip.locator('.item').first().textContent()), await ip.locator('.item').first().textContent());
  // home-screen app on iPhone: empty collection explains where the Safari data is
  await ix.close();
  const sx = await mk(); const sp = await sx.newPage(); watch(sp);
  await sp.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { configurable: true, get: () => true }); });
  await sp.goto(URL0 + '#collection');
  ok('F home-screen app explains that Safari data is separate', /不會自動帶過來/.test(await sp.locator('#view-collection, main').first().textContent()));
  await sx.close();
  const sx2 = await mk(); const sp2 = await sx2.newPage(); watch(sp2);
  await sp2.goto(URL0 + '#collection');
  ok('F normal browser does not show the home-screen note', !/不會自動帶過來/.test(await sp2.locator('main').textContent()));
  await sx2.close();

  // share sheet gets the file only
  const shx = await mk({ hasTouch: true, isMobile: true }); const shp = await shx.newPage(); watch(shp);
  await shp.addInitScript(() => {
    navigator.canShare = d => !!(d && d.files && d.files.length);
    navigator.share = async d => { window.__shared = { keys: Object.keys(d).sort().join(','), n: d.files.length, name: d.files[0].name }; };
  });
  await openScan(shp); await scanBy(shp, () => pick(shp)); await shp.click('.match [data-act="add"]');
  await shp.click('a[data-tab="collection"]'); await shp.click('#colToolbar [data-act="export"]'); await shp.waitForSelector('#dlgExport[open]');
  const coarse = await shp.evaluate(() => matchMedia('(pointer: coarse)').matches);
  await shp.click('[data-act="exp-json"]'); await shp.waitForTimeout(400);
  const shared = await shp.evaluate(() => window.__shared || null);
  ok('F share sheet receives only the file', coarse && shared && shared.keys === 'files' && shared.n === 1 && /\.json$/.test(shared.name), JSON.stringify(shared) + ' coarse=' + coarse);
  ok('F shared backup counts as a backup', await shp.evaluate(() => !!JSON.parse(localStorage.getItem('mfs.settings') || '{}').lastBackupAt));
  await shx.close(); reset();

  // in-app browser: a download that cannot be confirmed is not reported as a backup
  const UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/UQ1A.240205.004; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/121.0.0.0 Mobile Safari/537.36 Line/14.2.1/IAB';
  const wx = await mk({ userAgent: UA }); const wv = await wx.newPage(); watch(wv);
  await openScan(wv); await scanBy(wv, () => pick(wv)); await wv.click('.match [data-act="add"]');
  await wv.click('a[data-tab="collection"]'); await wv.click('#colToolbar [data-act="export"]'); await wv.waitForSelector('#dlgExport[open]');
  for (const k of ['json', 'csv', 'xml']) {
    await wv.click('[data-act="exp-' + k + '"]'); await wv.waitForTimeout(350);
    const s2 = await wv.evaluate(() => ({ open: document.querySelector('#dlgExport').open, msg: document.querySelector('#exportMsg').textContent, backed: !!JSON.parse(localStorage.getItem('mfs.settings') || '{}').lastBackupAt, toast: document.querySelector('#toast').classList.contains('on') ? document.querySelector('#toastMsg').textContent : '' }));
    ok('F in-app browser, ' + k + ': not reported as downloaded', s2.open && /內建瀏覽器/.test(s2.msg) && !s2.backed && !/已開始下載/.test(s2.toast), JSON.stringify(s2));
  }
  await wx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await wv.click('[data-act="exp-copy"]'); await wv.waitForTimeout(300);
  ok('F in-app browser: copying the backup text still counts', await wv.evaluate(() => /已複製/.test(document.querySelector('#exportMsg').textContent) && !!JSON.parse(localStorage.getItem('mfs.settings') || '{}').lastBackupAt), await wv.locator('#exportMsg').textContent());
  await wx.close(); reset();
  const nx = await mk(); const nv = await nx.newPage(); watch(nv);
  await openScan(nv); await scanBy(nv, () => pick(nv)); await nv.click('.match [data-act="add"]');
  await nv.click('a[data-tab="collection"]'); await nv.click('#colToolbar [data-act="export"]'); await nv.waitForSelector('#dlgExport[open]');
  const [dlF] = await Promise.all([nv.waitForEvent('download'), nv.click('[data-act="exp-json"]')]);
  await nv.waitForTimeout(250);
  ok('F ordinary browser still downloads and records the backup', !!dlF && await nv.evaluate(() => !document.querySelector('#dlgExport').open && !!JSON.parse(localStorage.getItem('mfs.settings') || '{}').lastBackupAt));
  await nx.close(); reset();

  // camera after the page was in the background
  const vx = await mk(); const vp = await vx.newPage(); watch(vp);
  await vp.addInitScript(() => {
    const md = navigator.mediaDevices, orig = md.getUserMedia.bind(md); window.__gum = 0;
    md.getUserMedia = async c => { window.__gum++; return orig(c); };
    window.__skew = 0; const n = Date.now.bind(Date); Date.now = () => n() + window.__skew;
    window.__hide = h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); };
  });
  await openScan(vp); await vp.click('[data-act="cam-start"]'); await vp.waitForSelector('#stage[data-state="live"]'); await vp.waitForFunction(() => document.querySelector('#video').videoWidth > 0);
  await vp.evaluate(() => window.__hide(true)); await vp.waitForTimeout(150);
  ok('F camera stops when the page is hidden', await vp.evaluate(() => !document.querySelector('#video').srcObject));
  const g1 = await vp.evaluate(() => window.__gum);
  await vp.evaluate(() => { window.__skew += 5000; window.__hide(false); }); await vp.waitForSelector('#stage[data-state="live"]', { timeout: 5000 });
  ok('F short absence: camera comes back by itself', await vp.evaluate(() => window.__gum) === g1 + 1);
  await vp.waitForFunction(() => document.querySelector('#video').videoWidth > 0);
  await vp.evaluate(() => window.__hide(true)); await vp.waitForTimeout(150);
  const g2 = await vp.evaluate(() => window.__gum);
  await vp.evaluate(() => { window.__skew += 90000; window.__hide(false); }); await vp.waitForTimeout(600);
  ok('F long absence: camera waits for a tap and says so', await vp.evaluate(() => window.__gum) === g2 && await vp.locator('#stage').getAttribute('data-state') === 'idle' && /相機已關閉/.test(await vp.locator('#camMsg').textContent()) && await vp.locator('#camMsg').isVisible(), 'gum ' + (await vp.evaluate(() => window.__gum) - g2) + ' state ' + await vp.locator('#stage').getAttribute('data-state'));
  await vp.click('[data-act="cam-start"]'); await vp.waitForSelector('#stage[data-state="live"]', { timeout: 5000 });
  ok('F one tap brings the camera back and clears the message', await vp.evaluate(() => window.__gum) === g2 + 1 && !(await vp.locator('#camMsg').isVisible()));
  await vx.close(); reset();

}

  /* ---------- G. follow-up review fixes ---------- */
  {
  reset();
  // the toast leaves the settings button free on phones
  for (const w of [320, 360, 390, 412]) {
    const x = await mk({ viewport: { width: w, height: 780 }, hasTouch: true }); const q = await x.newPage(); watch(q);
    fakeItems = [item('sw0001a', 'Battle Droid without Back Plastic', 0.93)];
    await openScan(q); await scanBy(q, () => pick(q)); await q.click('.match [data-act="add"]'); await q.waitForTimeout(150);
    await q.evaluate(() => window.scrollTo(0, 0));
    const t = await q.locator('#toast').boundingBox(), u = await q.locator('#toastAct').boundingBox(), g = await q.locator('[data-act="settings"]').boundingBox();
    const apart = t && g && (t.x + t.width <= g.x || t.y + t.height <= g.y || t.y >= g.y + g.height);
    await q.waitForTimeout(450); await q.touchscreen.tap(g.x + g.width / 2, g.y + g.height / 2); await q.waitForTimeout(250);
    ok('G ' + w + 'px: toast leaves the settings button free', apart && await q.locator('#dlgSettings').evaluate(d => d.open) && await q.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection') || '[]').length) === 1, t && g ? 'toast x ' + Math.round(t.x) + '-' + Math.round(t.x + t.width) + ' gear x ' + Math.round(g.x) + ' undo ' + (u ? Math.round(u.x) + '-' + Math.round(u.x + u.width) : '-') : 'missing');
    await x.close();
  }
  // tapping the same button twice near the top adds twice (the toast moves out of the way)
  for (const [w, h] of [[320, 568], [360, 640]]) {
    const x = await mk({ viewport: { width: w, height: h }, hasTouch: true }); const q = await x.newPage(); watch(q);
    fakeItems = [item('sw0001a', 'Top One', 0.9)].concat([1, 2, 3, 4, 5, 6, 7].map(i => item('alt' + i, 'Alternative Number ' + i, 0.7 - i / 100)));
    await openScan(q); await scanBy(q, () => pick(q));
    await q.evaluate(() => { const b = document.querySelectorAll('.alt [data-act="add"]')[1]; window.scrollTo(0, b.getBoundingClientRect().top + window.scrollY - 14); });
    await q.waitForTimeout(600);
    const b = await q.locator('.alt [data-act="add"]').nth(1).boundingBox();
    await q.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await q.waitForTimeout(1200);
    const t = await q.locator('#toast').boundingBox(), low = await q.evaluate(() => document.querySelector('#toast').classList.contains('low'));
    await q.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await q.waitForTimeout(300);
    const qty = await q.evaluate(() => { const r = JSON.parse(localStorage.getItem('mfs.collection') || '[]').find(r => r.id === 'alt2'); return r ? r.qty : 0; });
    ok('G ' + w + 'px: second tap on a button under the top toast still adds', b.y < 60 && low && t && t.y > b.y + b.height && t.y + t.height <= h - 58 && qty === 2, 'button y ' + Math.round(b.y) + ' low ' + low + ' toast y ' + (t ? Math.round(t.y) + '-' + Math.round(t.y + t.height) : '-') + ' qty ' + qty);
    await q.waitForTimeout(450); await q.locator('#toastMsg').fastClick();          // put the earlier toast away first
    await q.evaluate(() => { window.scrollTo(0, 0); const b = document.querySelector('.match [data-act="add"]').getBoundingClientRect(); window.scrollTo(0, Math.max(0, b.top - 260)); }); await q.waitForTimeout(500);
    const mb = await q.locator('.match [data-act="add"]').boundingBox();
    await q.touchscreen.tap(mb.x + mb.width / 2, mb.y + mb.height / 2); await q.waitForTimeout(250);
    const t2 = await q.locator('#toast').boundingBox();
    ok('G ' + w + 'px: a tap lower on the screen keeps the toast at the top', mb.y > 150 && t2 && t2.y < 40 && !(await q.evaluate(() => document.querySelector('#toast').classList.contains('low'))), 'button y ' + Math.round(mb.y) + ' toast y ' + (t2 ? Math.round(t2.y) : '-'));
    // a swallowed tap on undo must not keep the toast up by holding focus
    await q.waitForTimeout(600); await q.locator('.match [data-act="add"]').fastClick(); await q.locator('#toastAct').fastClick(); await q.waitForTimeout(80);
    ok('G ' + w + 'px: ignored tap on undo does not keep focus there', await q.evaluate(() => document.activeElement.id !== 'toastAct'));
    await x.close();
  }
  reset();
  // camera permission prompt still pending when the page goes to the background
  const px = await mk(); const pp = await px.newPage(); watch(pp);
  await pp.addInitScript(() => {
    const md = navigator.mediaDevices, orig = md.getUserMedia.bind(md); window.__gum = 0;
    md.getUserMedia = c => { window.__gum++; if (!window.__hold) return orig(c); return new Promise((res, rej) => { window.__allow = () => orig(c).then(res, rej); window.__deny = () => rej(new DOMException('denied', 'NotAllowedError')); }); };
    window.__skew = 0; const n = Date.now.bind(Date); Date.now = () => n() + window.__skew;
    window.__hide = h => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); };
  });
  await openScan(pp); await pp.evaluate(() => { window.__hold = true; });
  await pp.click('[data-act="cam-start"]'); await pp.waitForTimeout(200);
  await pp.evaluate(() => window.__hide(true)); await pp.waitForTimeout(100);
  await pp.evaluate(() => { window.__skew += 60000; window.__hide(false); }); await pp.waitForTimeout(250);
  ok('G pending permission prompt: no "camera closed" message on return', !(await pp.locator('#camMsg').isVisible()) && await pp.evaluate(() => window.__gum) === 1, await pp.locator('#camMsg').textContent());
  await pp.evaluate(() => window.__allow()); await pp.waitForSelector('#stage[data-state="live"]', { timeout: 5000 }).catch(() => {});
  ok('G pending permission prompt: allowing after the return opens the camera', await pp.locator('#stage').getAttribute('data-state') === 'live' && await pp.evaluate(() => window.__gum) === 1);
  // long absence with the camera live: focus goes to the button the message names
  await pp.evaluate(() => { window.__hold = false; }); await pp.waitForFunction(() => document.querySelector('#video').videoWidth > 0);
  await pp.evaluate(() => window.__hide(true)); await pp.waitForTimeout(100);
  await pp.evaluate(() => { window.__skew += 60000; window.__hide(false); }); await pp.waitForTimeout(300);
  ok('G long absence: focus lands on 開啟相機', await pp.evaluate(() => document.activeElement && document.activeElement.dataset.act === 'cam-start') && /相機已關閉/.test(await pp.locator('#camMsg').textContent()), await pp.evaluate(() => document.activeElement.tagName + ' ' + (document.activeElement.dataset.act || '')));
  // a prompt the browser rejects while the page is in the background is not treated as a refusal
  await pp.evaluate(() => { window.__hold = true; });
  await pp.click('[data-act="cam-start"]'); await pp.waitForTimeout(200);
  const camSetting = await pp.evaluate(() => JSON.parse(localStorage.getItem('mfs.settings') || '{}').camera);
  await pp.evaluate(() => window.__hide(true)); await pp.waitForTimeout(100); await pp.evaluate(() => window.__deny()); await pp.waitForTimeout(200);
  ok('G rejection in the background: no permission error, setting kept', !/沒有開啟權限/.test(await pp.locator('#camMsg').textContent()) && await pp.evaluate(() => JSON.parse(localStorage.getItem('mfs.settings') || '{}').camera) === camSetting, await pp.locator('#camMsg').textContent());
  await pp.evaluate(() => { window.__hold = false; window.__skew += 5000; window.__hide(false); }); await pp.waitForSelector('#stage[data-state="live"]', { timeout: 5000 }).catch(() => {});
  ok('G after that, a short absence still restarts the camera', await pp.locator('#stage').getAttribute('data-state') === 'live');
  await px.close(); reset();

  // in-app browser: the message fits the format that was asked for
  const UA2 = 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/UQ1A.240205.004; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/121.0.0.0 Mobile Safari/537.36 Line/14.2.1/IAB';
  const wx2 = await mk({ userAgent: UA2, viewport: { width: 360, height: 640 } }); const w2 = await wx2.newPage(); watch(w2);
  await w2.addInitScript(() => { try { if (!localStorage.getItem('mfs.collection')) localStorage.setItem('mfs.collection', JSON.stringify([{ id: 'a1', name: 'Fig A', type: 'fig', qty: 1 }, { id: 'o1', name: 'Other 1', type: 'other', qty: 1 }, { id: 'o2', name: 'Other 2', type: 'other', qty: 2 }])); } catch (e) {} });
  await w2.goto(URL0 + '#collection'); await w2.waitForSelector('.item');
  await w2.click('#colToolbar [data-act="export"]'); await w2.waitForSelector('#dlgExport[open]');
  const msgs = {};
  for (const k of ['xml', 'csv', 'json']) { await w2.click('[data-act="exp-' + k + '"]'); await w2.waitForTimeout(350); msgs[k] = await w2.locator('#exportMsg').textContent(); }
  const vis = await w2.evaluate(() => { const m = document.querySelector('#exportMsg').getBoundingClientRect(), d = document.querySelector('#dlgExport').getBoundingClientRect(); return m.top >= d.top - 1 && m.bottom <= d.bottom + 1; });
  ok('G in-app XML export says what was left out and how to finish', /不含 2 種/.test(msgs.xml) && /貼上文字還原/.test(msgs.xml), msgs.xml);
  ok('G in-app CSV export gives the route that works', /貼上文字還原/.test(msgs.csv) && !/不含/.test(msgs.csv), msgs.csv);
  ok('G in-app JSON export points to the copy button only', /複製備份文字/.test(msgs.json) && !/貼上文字還原/.test(msgs.json) && !/不含/.test(msgs.json), msgs.json);
  ok('G in-app export message is visible in the dialog and nothing is recorded', vis && await w2.evaluate(() => document.querySelector('#dlgExport').open && !JSON.parse(localStorage.getItem('mfs.settings') || '{}').lastBackupAt));
  await wx2.close(); reset();
  }


  /* ---------- H. second follow-up ---------- */
  {
  reset();
  const names = ['Yoda', 'Stormtrooper', 'Mace Windu', 'Finn', 'Rey', 'Han Solo', 'Chewbacca', 'Lando', 'Leia', 'R2-D2', 'C-3PO', 'Boba Fett'];
  const seed = names.map((n, i) => ({ id: 'c' + i, name: n, type: 'fig', qty: 1 }));
  for (const [w, h] of [[390, 844], [360, 640], [412, 915]]) {
    const x = await mk({ viewport: { width: w, height: h }, hasTouch: true }); const q = await x.newPage(); watch(q);
    await q.addInitScript(d => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mfs.collection', JSON.stringify(d)); sessionStorage.setItem('seeded', '1'); } } catch (e) {} }, seed);
    await q.goto(URL0 + '#collection'); await q.waitForSelector('.item');
    const count = () => q.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection') || '[]').length);
    // remove with the × of a right-column card that sits in the top strip, then tap the same spot again
    const put = async (sel, n, y) => { await q.evaluate(a => { const b = document.querySelectorAll(a.sel)[a.n]; window.scrollTo(0, b.getBoundingClientRect().top + window.scrollY - a.y); }, { sel, n, y }); await q.waitForTimeout(450); return q.locator(sel).nth(n).boundingBox(); };
    let b = await put('.item [data-act="dec"]', 3, 22);
    const px0 = b.x + b.width / 2, py0 = b.y + b.height / 2;
    await q.touchscreen.tap(px0, py0); await q.waitForSelector('#dlgAsk[open]'); await q.waitForTimeout(450);
    await q.locator('#dlgAsk .btn').nth(0).tap(); await q.waitForTimeout(900);
    const c1 = await count(), low1 = await q.evaluate(() => document.querySelector('#toast').classList.contains('low'));
    const hit1 = await q.evaluate(p => { const e = document.elementFromPoint(p.x, p.y); return e ? (e.id || e.dataset.act || e.tagName) : ''; }, { x: px0, y: py0 });
    await q.touchscreen.tap(px0, py0); await q.waitForTimeout(500);
    const askOpen = await q.locator('#dlgAsk').evaluate(d => d.open), c2 = await count();
    ok('H ' + w + 'px: after removing with ×, a tap on the same spot does not undo', py0 < 60 && c1 === 11 && low1 && c2 === 11 && hit1 !== 'toastAct' && askOpen, 'y ' + Math.round(py0) + ' count ' + c1 + '->' + c2 + ' low ' + low1 + ' under finger ' + hit1 + ' dialog ' + askOpen);
    if (askOpen) { await q.waitForTimeout(450); await q.locator('#dlgAsk .btn').nth(1).tap(); await q.waitForTimeout(450); }
    if (await q.locator('#toast').isVisible()) { await q.locator('#toastMsg').tap(); await q.waitForTimeout(200); }
    // same through the edit dialog's delete button
    b = await put('.item .open', 3, 10);
    const px1 = b.x + b.width / 2, py1 = b.y + 26;
    await q.touchscreen.tap(px1, py1); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
    await q.locator('#btnItemDelete').tap(); await q.waitForSelector('#dlgAsk[open]'); await q.waitForTimeout(450);
    await q.locator('#dlgAsk .btn').nth(0).tap(); await q.waitForTimeout(900);
    const c3 = await count(), low2 = await q.evaluate(() => document.querySelector('#toast').classList.contains('low'));
    await q.touchscreen.tap(px1, py1); await q.waitForTimeout(500);
    const editOpen = await q.locator('#dlgItem').evaluate(d => d.open), c4 = await count();
    ok('H ' + w + 'px: after removing from the edit dialog, a tap on the same spot does not undo', py1 < 60 && c3 === 10 && low2 && c4 === 10 && editOpen, 'y ' + Math.round(py1) + ' count ' + c3 + '->' + c4 + ' low ' + low2 + ' edit dialog ' + editOpen);
    if (editOpen) { await q.waitForTimeout(450); await q.keyboard.press('Escape'); await q.waitForTimeout(450); }
    // a removal started lower on the screen keeps the toast at the top, clear of the gear
    if (await q.locator('#toast').isVisible()) { await q.locator('#toastMsg').tap(); await q.waitForTimeout(200); }
    b = await put('.item [data-act="dec"]', 2, 300);
    await q.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await q.waitForSelector('#dlgAsk[open]'); await q.waitForTimeout(450);
    await q.locator('#dlgAsk .btn').nth(0).tap(); await q.waitForTimeout(300);
    const t = await q.locator('#toast').boundingBox();
    ok('H ' + w + 'px: a removal started lower down keeps the toast at the top', t && t.y < 40 && t.x + t.width <= w - 56 && !(await q.evaluate(() => document.querySelector('#toast').classList.contains('low'))), t ? 'toast ' + Math.round(t.x) + '-' + Math.round(t.x + t.width) + ' y ' + Math.round(t.y) : 'none');
    await x.close();
  }
  // line limit: four lines on phones, three on wider screens, and common long names are not cut
  for (const w of [320, 360, 390, 639, 640, 844]) {
    const x = await mk({ viewport: { width: w, height: 700 } }); const q = await x.newPage(); watch(q); await openScan(q);
    const r = await q.evaluate(() => { const m = document.querySelector('#toastMsg'); const out = { clamp: getComputedStyle(m).webkitLineClamp, cut: [] };
      ['已加入收藏：Clone Trooper, 501st Legion (Phase 2) - Blue Arms（共 2 個）', '已加入收藏：Stormtrooper - Male, Dual Molded Helmet（共 2 個）', '已加入收藏：Darth Vader - Printed Arms, Traditional Starched Fabric Cape（共 2 個）'].forEach(t => { toast(t, '復原', () => {}); if (m.scrollHeight > m.clientHeight + 1) out.cut.push(t.slice(6, 20)); });
      toast('x'.repeat(300), '復原', () => {}); const tr = document.querySelector('#toast').getBoundingClientRect(), a = document.querySelector('#toastAct').getBoundingClientRect(); out.h = Math.round(tr.height); out.undoOk = a.left >= 0 && a.right <= innerWidth && a.width >= 44 && a.height >= 44; return out; });
    ok('H ' + w + 'px: toast line limit is ' + (w <= 639 ? 4 : 3) + ' and ordinary long names fit', r.clamp === String(w <= 639 ? 4 : 3) && r.cut.length === 0 && r.undoOk && r.h <= 104, JSON.stringify(r));
    await x.close();
  }
  // the lower toast uses the full width again and stays above the tab bar - and, being as wide as the screen, above the round scan button that stands out of the bar
  const lx = await mk({ viewport: { width: 320, height: 568 }, hasTouch: true }); const lq = await lx.newPage(); watch(lq); await openScan(lq);
  const lr = await lq.evaluate(() => { tapY = 10; tapAt = performance.now(); toast('已加入收藏：' + 'Minifigure Utensil '.repeat(12), '復原', () => {}); const r = document.querySelector('#toast').getBoundingClientRect(); return { low: document.querySelector('#toast').classList.contains('low'), l: Math.round(r.left), r: Math.round(r.right), b: Math.round(r.bottom), t: Math.round(r.top),
    bar: Math.round(document.querySelector('.tabbar').getBoundingClientRect().top), btn: Math.round(document.querySelector('.tabbar a.scan').getBoundingClientRect().top) }; });
  ok('H low toast: centred, full width, above the tab bar', lr.low && lr.l === 12 && lr.r === 308 && lr.bar <= 568 - 58 && lr.btn === 568 - 58 - 32 && lr.b <= lr.btn && lr.t > 300, JSON.stringify(lr));
  await lx.close(); reset();
  }


  /* ---------- I. more candidates ---------- */
  {
  reset();
  const weak = [
    item('sw0002b', 'Boba Fett - Dark Red Highlights', 0.39),
    item('973pb0282c01', 'Torso SW Mandalorian Green Armor Panels Pattern', 0.36, { type: 'part', category: 'Minifigure, Torso Assembly, Decor.', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=973pb0282c01' }] }),
    item('sw0053', 'Jango Fett - Balaclava Head', 0.35),
    item('970c01pb07', 'Hips and White Legs with SW Clone Trooper Pattern', 0.28, { type: 'part', category: 'Minifigure, Legs, Decorated', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=970c01pb07' }] }),
    item('75192-1', 'Millennium Falcon', 0.27, { type: 'set', category: 'Star Wars', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75192-1' }] }),
    item('sw0107', 'Boba Fett (Cloud City)', 0.26),
  ];
  const strong2 = [item('sw0002', 'Boba Fett - Classic Grays', 0.73), item('sw0002a', 'Boba Fett - Bluish Grays', 0.69)];
  for (const [w, h] of [[390, 844], [320, 568]]) {
    const x = await mk({ viewport: { width: w, height: h }, hasTouch: true }); const q = await x.newPage(); watch(q);
    fakeItems = strong2.concat(weak);
    await openScan(q); await scanBy(q, () => pick(q));
    ok('I ' + w + 'px: asks the service for more candidates', /top_k_items=30/.test(last().query) && /min_similarity_items=0\.25/.test(last().query) && last().url.endsWith('/predict/'), last().query);
    ok('I ' + w + 'px: strong matches shown as before, weak ones folded away', await q.locator('.match').count() === 1 && await q.locator('.alt').count() === 1 && await q.locator('[data-act="more-toggle"]').getAttribute('aria-expanded') === 'false' && /（6）/.test(await q.locator('[data-act="more-toggle"]').textContent()), await q.locator('[data-act="more-toggle"]').textContent());
    ok('I ' + w + 'px: announcement counts only the strong matches', /找到 2 個可能的結果/.test(await q.evaluate(() => new Promise(r => setTimeout(() => r(document.querySelector('#sr').textContent), 400)))), await q.locator('#sr').textContent());
    ok('I ' + w + 'px: history keeps only the strong matches', await q.evaluate(() => JSON.parse(localStorage.getItem('mfs.history'))[0].items.length) === 2);
    await q.click('[data-act="more-toggle"]'); await q.waitForTimeout(150);
    const tabs = await q.locator('.tab').allTextContents();
    ok('I ' + w + 'px: expanded list with type filters and counts', await q.locator('.more .alt').count() === 6 && tabs.join('|') === '全部 6|人偶 3|上衣 1|零件 2|套組 1' && await q.evaluate(() => document.activeElement && document.activeElement.dataset.act === 'more-toggle'), tabs.join('|'));
    await q.click('.tab >> text=上衣'); await q.waitForTimeout(120);
    ok('I ' + w + 'px: torso filter shows only the torso', await q.locator('.more .alt').count() === 1 && /Torso SW/.test(await q.locator('.more .alt .nm').textContent()) && await q.locator('.tab[aria-pressed="true"]').textContent() === '上衣 1' && await q.evaluate(() => document.activeElement && document.activeElement.dataset.i === 'torso'));
    await q.click('.more [data-act="add-more"]'); await q.waitForTimeout(200);
    const col = await q.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection') || '[]'));
    ok('I ' + w + 'px: adding from the filtered list adds that item', col.length === 1 && col[0].id === '973pb0282c01' && col[0].type === 'part' && /已有 1/.test(await q.locator('.more .alt .sub').textContent()), JSON.stringify(col.map(r => r.id)));
    await q.click('.tab >> text=全部'); await q.waitForTimeout(120);
    const over = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const small = await q.evaluate(() => Array.from(document.querySelectorAll('.more button')).filter(e => e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5).length);
    ok('I ' + w + 'px: no sideways scroll, touch targets 44px', over <= 0 && small === 0, 'overflow ' + over + ' small ' + small);
    if (w === 390) await q.screenshot({ path: path.join(OUT, 'i1-more-390.png'), fullPage: true });
    if (w === 320) await q.screenshot({ path: path.join(OUT, 'i1-more-320.png'), fullPage: true });
    await q.click('[data-act="more-toggle"]'); await q.waitForTimeout(120);
    ok('I ' + w + 'px: list folds away again', await q.locator('.more .alt').count() === 0 && await q.locator('[data-act="more-toggle"]').getAttribute('aria-expanded') === 'false');
    // only weak candidates: say "not found" and open the list
    fakeItems = weak.slice(0, 3);
    await q.click('[data-act="retake"]'); await scanBy(q, () => pick(q));
    ok('I ' + w + 'px: only weak candidates = not found, list opened', /找不到符合的項目/.test(await q.locator('#resHead').textContent()) && await q.locator('.match').count() === 0 && await q.locator('.more .alt').count() === 3 && await q.locator('[data-act="more-toggle"]').getAttribute('aria-expanded') === 'true');
    ok('I ' + w + 'px: a scan with only weak candidates is not stored in history', await q.evaluate(() => JSON.parse(localStorage.getItem('mfs.history')).length) === 1);
    // nothing at all
    fakeItems = [];
    await q.click('[data-act="retake"]'); await scanBy(q, () => pick(q));
    ok('I ' + w + 'px: nothing returned = no extra section', await q.locator('.more').count() === 0 && /找不到符合的項目/.test(await q.locator('#resHead').textContent()));
    // duplicates and oversized lists from the service
    fakeItems = strong2.concat(strong2).concat(Array.from({ length: 60 }, (_, i) => item('w' + i, 'Weak ' + i, 0.3)));
    await q.click('[data-act="retake"]'); await scanBy(q, () => pick(q)); await q.click('[data-act="more-toggle"]'); await q.waitForTimeout(150);
    const cnt = await q.evaluate(() => ({ alt: document.querySelectorAll('.alts:not(.more .alts) .alt').length, more: document.querySelectorAll('.more .alt').length }));
    ok('I ' + w + 'px: duplicates dropped and list capped at 30 in total', cnt.alt === 1 && cnt.more === 26, JSON.stringify(cnt));
    await x.close(); reset();
  }
  // a reopened history entry has no extra list; mode chips still send the extra options
  const hx2 = await mk(); const hq = await hx2.newPage(); watch(hq);
  fakeItems = strong2.concat(weak);
  await openScan(hq); await scanBy(hq, () => pick(hq));
  await hq.click('a[data-tab="history"]'); await hq.locator('.hist button').first().click(); await hq.waitForSelector('#resHead'); await hq.waitForTimeout(600);
  ok('I reopened history entry shows no extra list', await hq.locator('.more').count() === 0 && await hq.locator('.alt').count() === 1);
  await hq.click('[data-act="retake"]'); await scanBy(hq, () => pick(hq));
  const n0 = reqs.length; await hq.locator('.chip:has(input[value="part"])').click(); await hq.waitForTimeout(900);
  ok('I other recognition types send the same options', reqs.length === n0 + 1 && last().url.endsWith('/predict/parts/') && /top_k_items=30/.test(last().query), last().url + '?' + last().query);
  await hx2.close(); reset();
  }

  ok('no page errors', errors.length === 0, errors.join(' | '));
  console.log(results.join('\n'));
  console.log(results.filter(r => r.startsWith('PASS')).length + ' passed, ' + results.filter(r => r.startsWith('FAIL')).length + ' failed');
  await browser.close();
})().catch(e => { console.log(results.join('\n')); console.error('CRASH', e); process.exit(1); });
