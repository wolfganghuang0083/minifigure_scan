  /* ---------- W. only the first page of BigGo is read, and what the window then says ---------- */
  {
  reset();
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'w' + seq, item_id: 'tw_bid_shopee:w' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 10276 羅馬競技場 全新', purl: 'https://shopee.tw/product/1/' + seq, affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + seq + '&rs=1.abc',
    image: 'https://cf.shopee.tw/file/tw-' + seq, currency: 'TWD', symbol: '$', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'seller' + seq } }, o); };
  const body = (list, total) => ({ result: true, total: total === undefined ? list.length : total, is_suggest_query: false, q_suggest: '', list: list });
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const setItem = (id, name) => item(id, name, 0.9, { type: 'set', category: 'Icons', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=' + id }] });
  const sm = p => p.evaluate(() => { const r = document.querySelector('#results .twrow .sm'); return r ? r.textContent : '(none)'; });
  const settle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 8000 }); };
  const x = await mk({ hasTouch: true, viewport: { width: 320, height: 640 } }); const q = await x.newPage(); watch(q);

  // --- W1: BigGo has 76 results, the page reads 25 and three of them are whole sets
  tw.body = u => body(qOf(u) === 'LEGO 10276' ? [row({ price: 36000 }), row({ price: 41000 }), row({ price: 45000 })] : [], 76);
  fakeItems = [setItem('10276-1', 'Colosseum')];
  await openScan(q); await scanBy(q, () => pick(q)); await settle(q);
  ok('W more pages than the one read, three found: the row says it is BigGo\'s first page', (await sm(q)) === 'BigGo 第一頁的開價・3 筆在賣，筆數少僅供參考', await sm(q));
  tw.body = u => body(qOf(u) === 'LEGO 10277' ? [row({ price: 36000, title: 'LEGO 樂高 10277 鱷魚火車頭' })] : [], 76);
  fakeItems = [setItem('10277-1', 'Crocodile')]; await scanBy(q, () => pick(q)); await settle(q);
  ok('W more pages, one found', (await sm(q)) === 'BigGo 第一頁的開價・只找到 1 筆在賣，不能當行情', await sm(q));
  tw.body = u => body(qOf(u) === 'LEGO 75810' ? [16888, 18500, 19999, 21000, 21500, 22800, 23999, 25500, 26991].map((p, i) => row({ price: p, title: 'LEGO 樂高 75810 怪奇物語 顛倒世界 全新 ' + i })) : [], 212);
  fakeItems = [setItem('75810-1', 'The Upside Down')]; await scanBy(q, () => pick(q)); await settle(q);
  const w = await q.evaluate(() => { const r = document.querySelector('#results .twrow'), s = r.querySelector('.sm'), b = r.querySelector('.big'); return { sm: s.textContent, h: Math.round(r.getBoundingClientRect().height), clipped: s.scrollHeight > s.clientHeight + 1, lines: Math.round(s.getBoundingClientRect().height / 17.55), big: b.textContent, cut: b.scrollWidth > b.clientWidth, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  ok('W more pages, nine found: the longest wording still fits the fixed row at 320 px', w.sm === 'BigGo 第一頁的開價・9 筆在賣・中位數 NT$21,500' && w.h === 76 && !w.clipped && w.lines <= 2 && !w.cut && w.over <= 0, JSON.stringify(w));
  await q.screenshot({ path: path.join(OUT, 'w1-first-page-320.png') });
  await q.waitForTimeout(2700);      // announced 2.5 s after the sentence that names the result
  ok('W the screen-reader announcement is unchanged', (await q.locator('#sr').textContent()) === 'BigGo 第一頁的開價 NT$16,888 到 NT$26,991，9 筆在賣', await q.locator('#sr').textContent());
  tw.body = u => body(qOf(u) === 'LEGO 75811' ? [row({ price: 900, title: 'LEGO 樂高 75811 全新' }), row({ price: 950, title: 'LEGO 樂高 75811 盒損' })] : []);
  fakeItems = [setItem('75811-1', 'Other')]; await scanBy(q, () => pick(q)); await settle(q);
  ok('W everything fits on the page read: the wording is the usual one', (await sm(q)) === '台灣賣場開價・2 筆在賣，筆數少僅供參考', await sm(q));

  // --- W2: the time of the look-up carries the date when it was not today
  const when = () => q.evaluate(() => { const p = Array.from(document.querySelectorAll('#twBody p.help')).pop(); return p ? p.textContent : ''; });
  await q.click('.twrow [data-act="tw-open"]'); await q.waitForSelector('#dlgTw[open]'); await q.waitForTimeout(450);
  const today = await when();
  await q.locator('#dlgTw [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);
  const exp = await q.evaluate(() => { const d = twKnown['set:75811']; d.when -= 26 * 3600 * 1000; const t = new Date(d.when); return (t.getMonth() + 1) + '/' + t.getDate() + ' ' + ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2); });
  await q.click('.twrow [data-act="tw-open"]'); await q.waitForSelector('#dlgTw[open]'); await q.waitForTimeout(450);
  const old = await when();
  ok('W an answer from today says so', /BigGo 比價 ↗，今天 \d\d:\d\d 查詢。/.test(today), today.slice(0, 40));
  ok('W an answer from another day shows the date too', old.indexOf('，' + exp + ' 查詢。') >= 0, exp + ' | ' + old.slice(0, 40));
  await q.locator('#dlgTw [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);
  await x.close();
  }
