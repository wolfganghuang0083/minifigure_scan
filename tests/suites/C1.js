  /* ---------- V. the price row: numbers in texts, a part without a look-up, more than ten listings ---------- */
  {
  reset();
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'v' + seq, item_id: 'tw_bid_shopee:v' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0585 Clone Trooper', purl: 'https://shopee.tw/product/1/' + seq, affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + seq + '&rs=1.abc',
    image: 'https://cf.shopee.tw/file/tw-11134207-' + seq, currency: 'TWD', symbol: '$', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'seller' + seq } }, o); };
  const body = (list, total) => ({ result: true, total: total === undefined ? list.length : total, is_suggest_query: false, q_suggest: '', list: list });
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const x = await mk({ hasTouch: true }); const q = await x.newPage(); watch(q);
  const outside = [];      // only the marketplaces' picture paths may be contacted, nothing else on those sites
  await x.route(u => /(^|\.)(shopee\.tw|yec\.tw|iopenmall\.tw)$/.test(u.hostname), route => { const u = route.request().url(); if (/^https:\/\/(cf\.shopee\.tw\/file\/|img\.yec\.tw\/ob\/|mall\.iopenmall\.tw\/website\/uploads_product\/)/.test(u)) return route.fallback(); outside.push(u); route.abort(); });
  const rowText = p => (p || q).evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async p => { await (p || q).waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 8000 }); };
  const openTw = async p => { await p.click('.twrow [data-act="tw-open"]'); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(450); };
  const closeTw = async p => { await p.locator('#dlgTw [data-act="close-dlg"]').first().click(); await p.waitForTimeout(400); };

  // --- V1: listings as BigGo really sends them: only Ruten's pictures sit on BigGo's image host
  tw.body = u => body(qOf(u) === 'LEGO sw0585' ? [
    row({ price: 448 }), row({ price: 480, image: 'https://img.yec.tw/zp/MerchandiseImages/abc.jpg', store: { name: 'Yahoo拍賣' }, nindex: 'tw_bid_ybid' }),
    row({ price: 520, image: 'https://mall.iopenmall.tw/x/y.jpg', store: { name: 'iOPEN Mall' }, nindex: 'tw_mall_iopen' }),
    row({ price: 580, image: 'https://img2.biggo.com/sY8XBPAbcdEF/https://img.ruten.com.tw/s1/a.jpg', store: { name: '露天拍賣' }, nindex: 'tw_bid_ruten' })] : []);
  fakeItems = [item('sw0585', 'Clone Trooper', 0.93)];
  await openScan(q); await scanBy(q, () => pick(q)); await settle();
  await openTw(q);
  const v1 = await q.evaluate(() => ({ rows: document.querySelectorAll('#twBody .tlist li').length, imgs: Array.from(document.querySelectorAll('#twBody .tlist img')).map(i => i.getAttribute('src')), ph: document.querySelectorAll('#twBody .tlist .thumb.ph').length, intro: document.querySelector('#twBody .help').textContent }));
  ok('V pictures load from BigGo and the marketplaces\' picture paths only; other addresses on those sites get the placeholder', v1.rows === 4 && v1.imgs.length === 2 && v1.imgs[0] === 'https://cf.shopee.tw/file/tw-11134207-1' && v1.imgs[1].indexOf('https://img2.biggo.com/') === 0 && v1.ph === 2 && outside.length === 0, JSON.stringify([v1.rows, v1.imgs, v1.ph, outside]));
  ok('V the window does not tell people to check a picture that most rows do not have', /請看標題和縮圖確認/.test(v1.intro) && /沒有縮圖的要點進賣場看/.test(v1.intro), v1.intro);
  await closeTw(q);

  // --- V2: more than ten listings on sale: the list is cut and says which ones are missing
  tw.hits = [];
  const many = []; for (let i = 0; i < 15; i++) many.push(row({ price: 5000 + i * 100, title: 'LEGO 樂高 10276 羅馬競技場 全新 ' + i }));
  tw.body = u => body(qOf(u) === 'LEGO 10276' ? many : []);
  fakeItems = [item('10276-1', 'Colosseum', 0.9, { type: 'set', category: 'Creator Expert', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=10276-1' }] })];
  await scanBy(q, () => pick(q)); await settle();
  await openTw(q);
  const v2 = await q.evaluate(() => ({ n: document.querySelectorAll('#twBody .tlist li').length, last: Array.from(document.querySelectorAll('#twBody .tlist .pr')).pop().textContent, meta: document.querySelector('#twBody .meta').textContent, more: Array.from(document.querySelectorAll('#twBody p.help')).map(p => p.textContent).filter(t => /沒有列出/.test(t)).join('|') }));
  ok('V fifteen on sale: ten are listed, the range covers all fifteen', v2.n === 10 && v2.last === 'NT$5,900' && /15 筆在賣/.test(v2.meta) && /NT\$5,000～6,400/.test(v2.meta), JSON.stringify(v2));
  ok('V the note says the rows left out are the dearer ones', v2.more === '還有 5 筆比較貴的沒有列出，可以到 BigGo 看。', v2.more);
  await closeTw(q);

  // --- V3: an answer BigGo rewrote is thrown away, so it must not make the window say "only the first page"
  tw.hits = [];
  tw.body = u => qOf(u) === 'LEGO sh0600' ? body([row({ price: 900, title: 'LEGO sh0600 Thor' })]) : Object.assign(body([row({ price: 50, title: '別的東西 sh600' })], 300), { is_suggest_query: true, q_suggest: 'lego sh60' });
  fakeItems = [item('sh0600', 'Thor', 0.9)];
  await scanBy(q, () => pick(q)); await settle();
  await openTw(q);
  const v3 = await q.evaluate(() => document.querySelector('#twBody .help').textContent);
  ok('V a rewritten answer does not count as "many products"', (await rowText()) === 'NT$900台灣賣場開價・只找到 1 筆在賣，不能當行情看開價' && !/只看了 BigGo 排在最前面的一頁/.test(v3), v3);
  await closeTw(q);
  tw.hits = [];
  tw.body = u => body([row({ price: 910, title: 'LEGO sh0601 Loki' })], qOf(u) === 'LEGO sh0601' ? 77 : 1);
  fakeItems = [item('sh0601', 'Loki', 0.9)];
  await scanBy(q, () => pick(q)); await settle();
  await openTw(q);
  ok('V an answer that was used and has more pages still says so', /只看了 BigGo 排在最前面的一頁/.test(await q.evaluate(() => document.querySelector('#twBody .help').textContent)));
  await closeTw(q);

  // --- V4: settings text; a part gets no price row and only the BrickLink link
  await q.click('[data-act="settings"]'); await q.waitForSelector('#dlgSettings[open]'); await q.waitForTimeout(450);
  const help = await q.locator('#sTwHelp').textContent();
  ok('V the settings help says a reopened record is looked up too', /打開一筆掃描紀錄/.test(help) && /只會送出編號/.test(help) && /不會送出照片/.test(help), help);
  await q.locator('#dlgSettings [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);
  tw.hits = [];
  fakeItems = [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001' }] })];
  await scanBy(q, () => pick(q)); await q.waitForTimeout(300);
  const v4 = await q.evaluate(() => Array.from(document.querySelectorAll('.match .market a')).map(a => a.textContent.trim()).join('|'));
  ok('V a part: no look-up, no price row, only the BrickLink link', tw.hits.length === 0 && await q.locator('#results .twrow').count() === 0 && v4 === 'BrickLink 成交價 ↗', tw.hits.length + ' ' + v4);

  // --- V5: a record opened after a reload is looked up again (the answer is only kept in memory)
  tw.hits = []; tw.body = u => body([row({ price: 650, title: 'LEGO lor001 Frodo TWMARK' })]);
  fakeItems = [item('lor001', 'Frodo', 0.9)]; await scanBy(q, () => pick(q)); await settle();
  const stored = await q.evaluate(() => Object.keys(localStorage).filter(k => /tw|biggo|price/i.test(k)).join(',') + '|' + (JSON.stringify(localStorage).indexOf('TWMARK') >= 0) + '|' + Object.keys(sessionStorage).length);
  await q.reload(); await q.waitForTimeout(300);
  tw.hits = [];
  await q.evaluate(() => { location.hash = '#history'; }); await q.waitForSelector('[data-act="hist-open"]');
  await q.locator('[data-act="hist-open"]').first().click(); await q.waitForSelector('#results .twrow'); await settle();
  ok('V nothing about the prices is stored; a record opened after a reload asks BigGo once more', stored === '|false|0' && tw.hits.length === 1 && /^NT\$650/.test(await rowText()), stored + ' hits=' + tw.hits.length + ' ' + await rowText());
  ok('V what goes to BigGo: the number only, no referer, no cookie', tw.hits.every(h => /\/search\/LEGO%20lor001\/product\?m=cp$/.test(h.url) && !('referer' in h.headers) && !('cookie' in h.headers)), JSON.stringify(tw.hits.map(h => [h.url, Object.keys(h.headers)])));
  await x.close();

  // --- V6: the widest range a row can show (five digits on both sides) on a 320 px phone
  const y = await mk({ hasTouch: true, viewport: { width: 320, height: 640 } }); const r = await y.newPage(); watch(r);
  tw.hits = []; tw.body = u => body(qOf(u) === 'LEGO 75810' ? [16888, 18500, 19999, 21000, 21500, 22800, 23999, 25500, 26991].map((p, i) => row({ price: p, title: 'LEGO 樂高 75810 怪奇物語 顛倒世界 全新 ' + i })) : []);
  fakeItems = [item('75810-1', 'The Upside Down', 0.9, { type: 'set', category: 'Stranger Things', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1' }] })];
  await openScan(r); await scanBy(r, () => pick(r)); await r.waitForSelector('.twrow .big');
  const wide = await r.evaluate(() => { const w = document.querySelector('#results .twrow'), b = w.querySelector('.big'); return { text: b.textContent, clientW: b.clientWidth, scrollW: b.scrollWidth, font: getComputedStyle(b).fontSize, h: Math.round(w.getBoundingClientRect().height), over: document.documentElement.scrollWidth - document.documentElement.clientWidth, smLines: Math.round(w.querySelector('.sm').getBoundingClientRect().height / 17.55) }; });
  ok('V at 320 px the widest price range is shown whole', wide.text === 'NT$16,888～26,991' && wide.scrollW <= wide.clientW && wide.h === 76 && wide.over <= 0 && wide.smLines <= 2, JSON.stringify(wide));
  await r.screenshot({ path: path.join(OUT, 'v6-range-320.png') });
  await y.close();
  for (const w of [360, 390]) {
    const z = await mk({ hasTouch: true, viewport: { width: w, height: 740 } }); const s = await z.newPage(); watch(s);
    await openScan(s); await scanBy(s, () => pick(s)); await s.waitForSelector('.twrow .big');
    const f = await s.evaluate(() => { const b = document.querySelector('#results .twrow .big'); return { font: getComputedStyle(b).fontSize, cut: b.scrollWidth > b.clientWidth }; });
    ok('V at ' + w + ' px the range keeps its 18 px size and is whole', f.font === '18px' && !f.cut, JSON.stringify(f));
    await z.close();
  }

  // --- V7: the look-up is switched on in another tab
  const c2 = await mk({ hasTouch: true }); const a = await c2.newPage(); watch(a);
  tw.hits = []; tw.delay = 0; tw.mode = 'ok'; tw.body = u => body(qOf(u) === 'LEGO hp150' ? [row({ price: 900, title: 'LEGO hp150 Harry' })] : []);
  await openScan(a);
  await a.evaluate(() => { const s = JSON.parse(localStorage.getItem('mfs.settings') || '{}'); s.tw = false; localStorage.setItem('mfs.settings', JSON.stringify(s)); });
  await a.reload(); await a.waitForTimeout(300);
  fakeItems = [item('hp150', 'Harry', 0.9)]; await scanBy(a, () => pick(a)); await a.waitForTimeout(300);
  const offState = tw.hits.length + ' ' + await a.locator('#results .twrow').count();
  const b = await c2.newPage(); watch(b);
  await openScan(b); await b.click('[data-act="settings"]'); await b.waitForSelector('#dlgSettings[open]'); await b.waitForTimeout(450);
  await b.locator('#sTw').check(); await b.click('#formSettings [type="submit"]'); await b.waitForTimeout(900);
  let stuck = false; try { await settle(a); } catch (e) { stuck = true; }
  ok('V switched on in another tab: the result here gets its price, not an endless "looking up"', offState === '0 0' && !stuck && /^NT\$900/.test(await rowText(a)) && tw.hits.length === 1, offState + ' stuck=' + stuck + ' hits=' + tw.hits.length + ' ' + await rowText(a));
  const n1 = tw.hits.length;
  await b.evaluate(() => { localStorage.setItem('mfs.build', JSON.stringify({ v: 1 })); }); await a.waitForTimeout(500);
  ok('V an unrelated change in the other tab asks BigGo nothing', tw.hits.length === n1, tw.hits.length + '/' + n1);
  // a failed look-up is not tried again just because another tab saved something
  tw.mode = 'fail'; tw.hits = []; fakeItems = [item('hp151', 'Ron', 0.9)]; await scanBy(a, () => pick(a)); await settle(a);
  const failed = tw.hits.length + ' ' + await rowText(a);
  await b.evaluate(() => { localStorage.setItem('mfs.build', JSON.stringify({ v: 2 })); }); await a.waitForTimeout(800);
  ok('V a failed look-up is not repeated when the other tab saves something', /^1 讀不到台灣賣場的開價/.test(failed) && tw.hits.length === 1 && /^讀不到台灣賣場的開價/.test(await rowText(a)), failed + ' -> hits=' + tw.hits.length);
  tw.mode = 'ok';
  await c2.close();
  }
