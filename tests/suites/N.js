  /* ---------- N. Taiwanese asking prices from the BigGo search ---------- */
  {
  reset();
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'o' + seq, item_id: 'tw_bid_shopee:o' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0585 Clone Trooper', purl: 'https://shopee.tw/product/1/' + seq, affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + seq + '&rs=1.abc',
    image: 'https://img2.biggo.com/190x,abc/https://cf.shopee.tw/file/' + seq, currency: 'TWD', symbol: '$', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'seller' + seq } }, o); };
  const body = list => ({ result: true, total: list.filter(x => !(x && x.is_ad === true)).length, is_suggest_query: false, q_suggest: '', list: list });
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const x = await mk({ hasTouch: true }); const q = await x.newPage(); watch(q);
  const rowText = () => q.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async () => { await q.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 8000 }); };
  const focus = () => q.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + ']' : '') : 'none'; });

  // --- N1: a figure with both spellings, good rows, junk rows, delisted rows
  const canon = [
    row({ price: 448, image: 'https://cf.shopee.tw/file/aaa111' }), row({ price: 480, title: 'LEGO sw0585 克隆兵 二手', nindex: 'tw_bid_ruten', store: { name: '露天拍賣' } }),
    row({ price: 480, title: 'LEGO sw0585 克隆兵 二手', nindex: 'tw_bid_ruten', store: { name: '露天拍賣' } }),                 // same title and price: one listing
    row({ price: 520, title: '樂高 SW0585 全新', image: 'https://img.yec.tw/ob/image/x-1.jpg' }), row({ price: 580, title: '【TEST】LEGO sw585 人偶', image: 'https://mall.iopenmall.tw/website/uploads_product/w/p.jpeg?hash=1' }),
    row({ price: 30, title: 'LEGO sw0585 二手身體' }), row({ price: 900, title: 'LEGO sw0585 共3隻 合售' }), row({ price: 700, title: 'LEGO sw0585 sw0586 兩款' }),
    row({ price: 99999, title: 'LEGO sw0585 詢價' }), row({ price: 1200, title: 'LEGO sw0585 已售', is_offline: true }),
    row({ price: 400, title: 'LEGO sw0585 廣告', is_ad: true }), row({ price: 401, title: 'LEGO sw0585 過期', is_expired: true }), row({ price: 402, title: 'LEGO sw0585 美金', currency: 'USD' }),
    row({ price: 403, title: 'LEGO sw0586 別款' }), row({ price: 404, title: 'LEGO sw05850 更長的編號' }), row({ price: 0, title: 'LEGO sw0585 零元' }), row({ price: 405, title: 'LEGO sw0585 找不到', is_notfound: true }),
    'junk', null, { title: 'LEGO sw0585 no price' }];
  const alt = [
    row({ price: 500, title: 'LEGO sw585 Clone', image: 'https://cf.shopee.tw/elsewhere/x.jpg' }), row({ price: 9000, title: 'LEGO sw585 稀有', image: 'https://mall.iopenmall.tw/member/logout' }),
    row({ price: 505, title: '<img src=x onerror=window.__tw=1> sw585 "q" \'s', shop: { name: '<b>bold</b>', username: '' } }),
    row({ price: 510, title: 'LEGO sw585 壞連結', affurl: 'javascript:alert(1)', image: 'https://evil.example/x.png' }),
    row({ price: 512, title: 'LEGO sw585 外站連結', affurl: '//evil.example/r/?x=1', image: 'javascript:alert(2)' }),
    row({ price: 450, title: 'LEGO sw585 多規格', multiple: { min_price: 450, max_price: 2000 } })];
  tw.delay = 500;
  tw.body = u => body(qOf(u) === 'LEGO sw0585' ? canon : qOf(u) === 'LEGO sw585' ? alt : []);
  fakeItems = [item('sw0585', 'Clone Trooper', 0.93)];
  await openScan(q); await q.locator('[data-act="pick"]').first().focus(); await scanBy(q, () => pick(q));
  const loading = await q.evaluate(() => { const r = document.querySelector('#results .twrow'), b = document.querySelector('.match [data-act="add"]'), m = document.querySelector('.match .market'); return { t: r.textContent.trim(), h: Math.round(r.getBoundingClientRect().height), add: Math.round(b.getBoundingClientRect().top), mk: Math.round(m.getBoundingClientRect().top), btns: r.querySelectorAll('button,a').length }; });
  const f0 = await focus();
  await settle();
  const done = await q.evaluate(() => { const r = document.querySelector('#results .twrow'), b = document.querySelector('.match [data-act="add"]'), m = document.querySelector('.match .market'); return { big: r.querySelector('.big').textContent, sm: r.querySelector('.sm').textContent, h: Math.round(r.getBoundingClientRect().height), add: Math.round(b.getBoundingClientRect().top), mk: Math.round(m.getBoundingClientRect().top), bh: Math.round(r.querySelector('[data-act="tw-open"]').getBoundingClientRect().height) }; });
  ok('N while looking up, the row says so and has no button', loading.t === '查台灣賣場的開價…' && loading.btns === 0, JSON.stringify(loading));
  ok('N two requests, one spelling after the other, plain GETs with m=cp', tw.hits.length === 2 && tw.hits[0].url === 'https://api.biggo.com/api/v1/spa/search/LEGO%20sw0585/product?m=cp' && tw.hits[1].url === 'https://api.biggo.com/api/v1/spa/search/LEGO%20sw585/product?m=cp' && tw.hits.every(h => h.method === 'GET'), JSON.stringify(tw.hits.map(h => h.method + ' ' + h.url)));
  ok('N the requests carry no custom header, cookie or content type', tw.hits.every(h => !('site' in h.headers) && !('region' in h.headers) && !('cookie' in h.headers) && !('authorization' in h.headers) && !('content-type' in h.headers)), JSON.stringify(Object.keys(tw.hits[0].headers)));
  ok('N range and median come from whole, live, de-duplicated listings only', done.big === 'NT$448～580' && done.sm === '台灣賣場開價・8 筆在賣・中位數 NT$508', done.big + ' | ' + done.sm);
  ok('N the row keeps its height and nothing below or above it moves when the answer arrives', loading.h === done.h && loading.add === done.add && loading.mk === done.mk && done.bh >= 44, JSON.stringify([loading, done]));
  ok('N focus is not moved by the answer', f0 === await focus(), f0 + ' -> ' + await focus());
  await q.waitForTimeout(2700);      // the price is announced 2.5 s after the sentence that names the result, so that sentence is not cut off
  ok('N the price is announced to screen readers', (await q.locator('#sr').textContent()) === '台灣賣場開價 NT$448 到 NT$580，8 筆在賣', await q.locator('#sr').textContent());
  ok('N the request sends no Referer', tw.hits.every(h => !('referer' in h.headers)), JSON.stringify(tw.hits[0].headers.referer || ''));
  await q.screenshot({ path: path.join(OUT, 'n1-card-390.png'), fullPage: true });
  await q.click('.twrow [data-act="tw-open"]'); await q.waitForSelector('#dlgTw[open]'); await q.waitForTimeout(450);
  const dlg = await q.evaluate(() => ({ h3: Array.from(document.querySelectorAll('#twBody h3')).map(e => e.textContent).join('|'),
    lists: Array.from(document.querySelectorAll('#twBody .tlist')).map(u => Array.from(u.querySelectorAll('li')).map(li => (li.querySelector('.pr').textContent + ' ' + (li.querySelector('.why') ? li.querySelector('.why').textContent : '')).trim())),
    hrefs: Array.from(document.querySelectorAll('#twBody .tlist a')).map(a => a.getAttribute('href')), plain: document.querySelectorAll('#twBody .tlist div.tl').length,
    imgs: Array.from(document.querySelectorAll('#twBody .tlist img')).map(i => i.getAttribute('src')), evil: document.querySelectorAll('#twBody img[src*="evil"], #twBody b, #twBody .tlist img[onerror]').length,
    xss: Array.from(document.querySelectorAll('#twBody .nm')).some(n => n.textContent === '<img src=x onerror=window.__tw=1> sw585 "q" \'s'), seller: Array.from(document.querySelectorAll('#twBody .sub')).some(n => n.textContent === '賣家：<b>bold</b>'),
    foot: Array.from(document.querySelectorAll('#twBody .row a')).map(a => a.textContent.trim() + ' ' + a.getAttribute('href')), help: Array.from(document.querySelectorAll('#twBody .help')).map(p => p.textContent).join(' // '),
    rel: Array.from(document.querySelectorAll('#twBody a')).every(a => a.target === '_blank' && /noopener/.test(a.rel) && /noreferrer/.test(a.rel)),
    minH: Math.min.apply(null, Array.from(document.querySelectorAll('#twBody .tlist a')).map(a => a.getBoundingClientRect().height)), over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    meta: document.querySelector('#twBody .meta').textContent }));
  ok('N window sections: on sale, probably not whole, delisted', dlg.h3 === '在賣的（8）|可能不是完整一隻（6）|已下架（1）', dlg.h3);
  ok('N on-sale rows are cheapest first', dlg.lists[0].join(',') === 'NT$448,NT$480,NT$500,NT$505,NT$510,NT$512,NT$520,NT$580', dlg.lists[0].join(','));
  ok('N doubtful rows say why and stay out of the range', dlg.lists[1].join(',') === 'NT$30 可能只是零件,NT$450 多種規格，價差很大,NT$700 標題裡還有別的編號,NT$900 和別的東西合售,NT$9,000 價格和其他幾筆差很多,NT$99,999 價格像是佔位用的', dlg.lists[1].join(','));
  ok('N delisted rows are listed apart', dlg.lists[2].join(',') === 'NT$1,200', dlg.lists[2].join(','));
  ok('N ads, expired, foreign-currency, other-number and zero-price rows are dropped', !/NT\$40[0-5]\b/.test(JSON.stringify(dlg.lists)) && dlg.lists[0].length + dlg.lists[1].length + dlg.lists[2].length === 15, JSON.stringify(dlg.lists));
  ok('N every listing link is BigGo\'s own redirect; bad links become plain rows', dlg.hrefs.length === 13 && dlg.hrefs.every(h => /^https:\/\/biggo\.com\.tw\/r\/\?i=tw_bid_shopee&id=\d+&purl=/.test(h)) && dlg.plain === 2, dlg.plain + ' ' + JSON.stringify(dlg.hrefs.slice(0, 2)));
  ok('N titles and sellers are shown as text, nothing injected', dlg.xss && dlg.seller && dlg.evil === 0 && await q.evaluate(() => window.__tw === undefined));
  ok('N thumbnails come only from BigGo\'s and the marketplaces\' picture hosts, on their picture paths', dlg.imgs.length === 11 && dlg.imgs.every(s => /^https:\/\/(img2\.biggo\.com\/|cf\.shopee\.tw\/file\/|img\.yec\.tw\/ob\/|mall\.iopenmall\.tw\/website\/uploads_product\/)/.test(s)) && dlg.imgs.indexOf('https://cf.shopee.tw/file/aaa111') >= 0 && dlg.imgs.indexOf('https://img.yec.tw/ob/image/x-1.jpg') >= 0 && dlg.imgs.indexOf('https://mall.iopenmall.tw/website/uploads_product/w/p.jpeg?hash=1') >= 0, JSON.stringify(dlg.imgs) + ' n=' + dlg.imgs.length);
  ok('N nothing was requested from an address outside those picture paths', tw.imgs.every(u => !/elsewhere|logout|evil/.test(u)) && stray.length === 0, JSON.stringify(tw.imgs.filter(u => /elsewhere|logout|evil/.test(u)).concat(stray)));
  ok('N footer links to both BigGo searches and credits the source', dlg.foot.join(' | ') === '在 BigGo 看全部 ↗ https://biggo.com.tw/s/LEGO%20sw0585/ | BigGo（sw585） ↗ https://biggo.com.tw/s/LEGO%20sw585/' && /資料來源：BigGo 比價/.test(dlg.help) && /經由 BigGo 開啟賣場頁面/.test(dlg.help), dlg.foot.join(' | '));
  ok('N the window says these are asking prices without shipping', /不是成交價，也不含運費/.test(dlg.help) && /「sw0585」或「sw585」/.test(dlg.help), dlg.help.slice(0, 120));
  ok('N window links open in a new tab without a referrer; rows are tall enough; no sideways overflow', dlg.rel && dlg.minH >= 44 && dlg.over <= 0, dlg.minH + ' ' + dlg.over);
  ok('N window header tags', /sw0585/.test(dlg.meta) && /8 筆在賣/.test(dlg.meta) && /NT\$448～580/.test(dlg.meta), dlg.meta);
  await q.screenshot({ path: path.join(OUT, 'n2-window-390.png') });
  await q.locator('#dlgTw .dlg-foot [data-act="close-dlg"]').click(); await q.waitForTimeout(400);
  ok('N closing the window returns focus to 看開價', await focus() === 'BUTTON[tw-open]', await focus());

  // --- N2: the answer is kept; a rescan of the same figure asks nothing
  const n0 = tw.hits.length;
  await scanBy(q, () => pick(q)); await q.waitForTimeout(300);
  ok('N a rescan of the same figure reuses the answer', tw.hits.length === n0 && /NT\$448～580/.test(await rowText()), tw.hits.length + ' ' + await rowText());

  // --- N3: the thin cases
  tw.delay = 0;
  const one = async (id, bodies, name) => { tw.hits = []; tw.body = u => bodies[qOf(u)] || body([]); fakeItems = [item(id, name || 'Fig', 0.9)]; await scanBy(q, () => pick(q)); await settle(); return rowText(); };
  let t = await one('st003', { 'LEGO st003': body([row({ price: 1325, title: 'LEGO樂高怪奇物語人仔st003威爾' }), row({ price: 30, title: 'LEGO 樂高 75810 二手身體 Will Byers st003' })]) });
  ok('N one live listing: the price, and a warning that it is not a market price', t === 'NT$1,325台灣賣場開價・只找到 1 筆在賣，不能當行情看開價' && tw.hits.length === 1, t + ' hits=' + tw.hits.length);
  t = await one('hp150', { 'LEGO hp150': body([row({ price: 100, title: 'LEGO hp150' }), row({ price: 409, title: '樂高 HP150 人偶' })]) });
  ok('N two listings: range, no median', t === 'NT$100～409台灣賣場開價・2 筆在賣，筆數少僅供參考看開價', t);
  t = await one('col123', { 'LEGO col123': body([row({ price: 300, title: 'LEGO col123' }), row({ price: 300, title: 'LEGO COL123 another' })]) });
  ok('N same price twice: one number, not a range', /^NT\$300台灣賣場開價・2 筆在賣/.test(t), t);
  t = await one('sw0002', { 'LEGO sw0002': body([row({ price: 1500, title: 'LEGO sw0002 Boba', is_offline: true }), row({ price: 555, title: 'LEGO sw0002', is_offline: true })]), 'LEGO sw002': body([row({ price: 100, title: 'LEGO sw002 鑰匙圈' })]) });
  ok('N nothing whole on sale: says so and still offers the list', t === '沒找到確定是完整一隻又還在賣的。另有 1 筆不確定、2 筆已下架。看開價', t);
  await q.click('.twrow [data-act="tw-open"]'); await q.waitForSelector('#dlgTw[open]'); await q.waitForTimeout(450);
  ok('N that list has no on-sale section', (await q.evaluate(() => Array.from(document.querySelectorAll('#twBody h3')).map(e => e.textContent).join('|'))) === '可能不是完整一隻（1）|已下架（2）');
  await q.locator('#dlgTw [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);
  t = await one('cty0001', {});
  const goHref = await q.locator('.twrow a').getAttribute('href');
  ok('N nothing found: says so and links to the BigGo search', t === '台灣賣場沒找到標題有「cty0001」的商品。到 BigGo 找 ↗' && goHref === 'https://biggo.com.tw/s/LEGO%20cty0001/' && tw.hits.length === 2, t + ' ' + goHref);
  t = await one('njo0717', { 'LEGO njo0717': Object.assign(body([row({ price: 200, title: 'LEGO njo0717 Lloyd' })]), { is_suggest_query: true, q_suggest: 'lego njo070' }) });
  ok('N a search BigGo rewrote is ignored', /沒找到標題有「njo0717」/.test(t), t);

  // --- N4: failures leave a link and are not retried
  tw.mode = 'fail'; t = await one('tlm001', {});
  ok('N network failure: a link, no retry', t === '讀不到台灣賣場的開價，可以到 BigGo 看。到 BigGo 找 ↗' && tw.hits.length === 1 && await q.locator('.twrow button').count() === 0, t + ' hits=' + tw.hits.length);
  tw.mode = '500'; t = await one('tlm002', {});
  ok('N server error: the same', /^讀不到台灣賣場的開價/.test(t) && tw.hits.length === 1, t);
  tw.mode = 'text'; t = await one('tlm003', {});
  ok('N an answer that is not JSON: the same', /^讀不到台灣賣場的開價/.test(t), t);
  tw.mode = 'ok'; tw.hits = []; tw.body = u => qOf(u) === 'LEGO tlm004' ? '{"result":false}' : body([]);
  fakeItems = [item('tlm004', 'Fig', 0.9)]; await scanBy(q, () => pick(q)); await settle();
  ok('N an answer of the wrong shape: the same', /^讀不到台灣賣場的開價/.test(await rowText()), await rowText());
  // one spelling fails, the other answers
  tw.hits = []; let nth = 0; tw.mode = 'ok';
  tw.body = u => qOf(u) === 'LEGO sh0105' ? '<html>' : body([row({ price: 250, title: 'LEGO sh105 Hawkeye' })]);
  fakeItems = [item('sh0105', 'Hawkeye', 0.9)]; await scanBy(q, () => pick(q)); await settle();
  await q.click('.twrow [data-act="tw-open"]'); await q.waitForSelector('#dlgTw[open]'); await q.waitForTimeout(450);
  ok('N one spelling unreadable: the other is shown, with a note', /^NT\$250/.test(await rowText()) && /有一種編號寫法這次沒查到/.test(await q.locator('#twBody').textContent()), await rowText());
  await q.locator('#dlgTw [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);

  // --- N5: sets
  tw.hits = [];
  tw.body = u => qOf(u) === 'LEGO 75810' ? Object.assign(body([
    row({ price: 21500, title: 'LEGO 樂高 75810 怪奇物語 顛倒世界 全新未拆' }), row({ price: 24999, title: '樂高 75810 The Upside Down 含人偶 盒況佳' }),
    row({ price: 899, title: 'LEGO 75810 專用 壓克力展示盒' }), row({ price: 650, title: 'LEGO 75810 人偶 Will 單售' }), row({ price: 417000, title: 'LEGO 75810 怪奇物語' }),
    row({ price: 500, title: '某牌 75810 型號濾網' }), row({ price: 501, title: 'LEGO 175810 別的' }), row({ price: 502, title: 'LEGO 758101' })]), { total: 212 }) : body([]);
  fakeItems = [item('75810-1', 'The Upside Down', 0.9, { type: 'set', category: 'Stranger Things', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1' }] })];
  await scanBy(q, () => pick(q)); await settle();
  ok('N set: asked once without the -1', tw.hits.length === 1 && tw.hits[0].url === 'https://api.biggo.com/api/v1/spa/search/LEGO%2075810/product?m=cp', JSON.stringify(tw.hits.map(h => h.url)));
  ok('N set: only whole sets count', (await rowText()) === 'NT$21,500～24,999BigGo 第一頁的開價・2 筆在賣，筆數少僅供參考看開價', await rowText());
  await q.click('.twrow [data-act="tw-open"]'); await q.waitForSelector('#dlgTw[open]'); await q.waitForTimeout(450);
  const sd = await q.evaluate(() => ({ h3: Array.from(document.querySelectorAll('#twBody h3')).map(e => e.textContent).join('|'), odd: Array.from(document.querySelectorAll('#twBody .tlist')[1].querySelectorAll('li')).map(li => li.querySelector('.pr').textContent + ' ' + li.querySelector('.why').textContent).join(','), help: document.querySelector('#twBody .help').textContent, foot: document.querySelectorAll('#twBody .row a').length }));
  ok('N set window: accessories, single figures and placeholder prices are set apart; other products are dropped', sd.h3 === '在賣的（2）|可能不是完整一盒（3）' && sd.odd === 'NT$650 周邊、拆賣或相容品,NT$899 周邊、拆賣或相容品,NT$417,000 價格像是佔位用的', sd.h3 + ' ' + sd.odd);
  ok('N set window: says only the first page was read, one footer search link', /只看了 BigGo 排在最前面的一頁/.test(sd.help) && sd.foot === 1, sd.help);
  await q.locator('#dlgTw [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);

  // --- N6: no lookup for parts and for numbers the search cannot be trusted with
  tw.hits = [];
  for (const it of [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick' }), item('375-2', 'Yellow Castle', 0.9, { type: 'set' }), item('sw 0001', 'Spaced', 0.9), item('col25-12', 'Hyphen', 0.9), item('x1', 'Short', 0.9)]) {
    fakeItems = [it]; await scanBy(q, () => pick(q)); await q.waitForTimeout(250);
    ok('N no price lookup for ' + it.id, tw.hits.length === 0 && await q.locator('#results .twrow').count() === 0, tw.hits.length + ' ' + await rowText());
  }

  // --- N7: a late answer for a replaced result is dropped
  tw.hits = []; tw.delay = 1200; tw.body = u => body([row({ price: 777, title: 'LEGO poc001 Jack' })]);
  fakeItems = [item('poc001', 'Jack', 0.9)]; await scanBy(q, () => pick(q));
  fakeItems = [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick' })]; await scanBy(q, () => pick(q)); await q.waitForTimeout(1700);
  ok('N a late answer leaves the newer result alone', await q.locator('#results .twrow').count() === 0 && (await q.locator('.match h2').textContent()) === 'Brick 2 x 4');
  tw.delay = 0;

  // --- N8: the switch in settings
  await q.click('[data-act="settings"]'); await q.waitForSelector('#dlgSettings[open]'); await q.waitForTimeout(450);
  ok('N settings: the switch is on by default and explained', await q.locator('#sTw').isChecked() && /只會送出編號/.test(await q.locator('#sTwHelp').textContent()) && /BigGo 沒有正式開放/.test(await q.locator('#dlgSettings .about').textContent()));
  await q.locator('#sTw').uncheck(); await q.click('#formSettings [type="submit"]'); await q.waitForTimeout(500);
  tw.hits = []; fakeItems = [item('lor001', 'Frodo', 0.9)]; await scanBy(q, () => pick(q)); await q.waitForTimeout(400);
  const saved = await q.evaluate(() => JSON.parse(localStorage.getItem('mfs.settings')).tw);
  ok('N switched off: no request, no row, and the choice is stored', tw.hits.length === 0 && await q.locator('#results .twrow').count() === 0 && saved === false, tw.hits.length + ' ' + saved);
  ok('N switched off: the look-up links are still there', await q.locator('.match .market a').count() === 6);
  tw.body = u => body([row({ price: 650, title: 'LEGO lor001 Frodo' })]);
  await q.click('[data-act="settings"]'); await q.waitForSelector('#dlgSettings[open]'); await q.waitForTimeout(450);
  await q.locator('#sTw').check(); await q.click('#formSettings [type="submit"]'); await settle(); await q.waitForSelector('.twrow .big');
  ok('N switched back on: the result on screen gets its price', /^NT\$650/.test(await rowText()) && tw.hits.length === 1, await rowText());
  await x.close();

  // --- N9: reopened from history, narrow screen, dark mode
  const y = await mk({ hasTouch: true, viewport: { width: 320, height: 640 }, colorScheme: 'dark' }); const r = await y.newPage(); watch(r);
  tw.hits = []; tw.body = u => body(qOf(u) === 'LEGO sw0585' ? canon : qOf(u) === 'LEGO sw585' ? alt : []);
  fakeItems = [item('sw0585', 'Clone Trooper', 0.93)];
  await openScan(r); await scanBy(r, () => pick(r)); await r.waitForSelector('.twrow .big');
  const narrow = await r.evaluate(() => { const w = document.querySelector('#results .twrow'); return { h: Math.round(w.getBoundingClientRect().height), over: document.documentElement.scrollWidth - document.documentElement.clientWidth, cut: w.querySelector('.big').scrollWidth > w.querySelector('.big').clientWidth, smLines: Math.round(w.querySelector('.sm').getBoundingClientRect().height / 17.55) }; });
  ok('N at 320 px the row keeps its height, shows the whole range and does not overflow', narrow.h === 76 && narrow.over <= 0 && !narrow.cut && narrow.smLines <= 2, JSON.stringify(narrow));
  await r.screenshot({ path: path.join(OUT, 'n3-card-320-dark.png'), fullPage: true });
  await r.click('.twrow [data-act="tw-open"]'); await r.waitForSelector('#dlgTw[open]'); await r.waitForTimeout(450);
  ok('N at 320 px the window does not overflow sideways', await r.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth <= 0 && document.querySelector('#dlgTw').scrollWidth <= document.querySelector('#dlgTw').clientWidth + 1));
  await r.screenshot({ path: path.join(OUT, 'n4-window-320-dark.png') });
  await r.locator('#dlgTw [data-act="close-dlg"]').first().click(); await r.waitForTimeout(400);
  await r.evaluate(() => { location.hash = '#history'; }); await r.waitForSelector('#histList [data-act="hist-open"], .hist [data-act="hist-open"], [data-act="hist-open"]');
  const hb = tw.hits.length;
  await r.locator('[data-act="hist-open"]').first().click(); await r.waitForSelector('#results .twrow .big');
  ok('N reopened from history: the price row is back without a new request', /NT\$448～580/.test(await r.locator('#results .twrow').textContent()) && tw.hits.length === hb, tw.hits.length + '/' + hb);
  await y.close();
  }
