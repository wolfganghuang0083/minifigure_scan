  /* ---------- P. Taiwanese asking prices: the filtering rules. The listings are made up; each has the wording that a rule looks at ---------- */
  {
  reset();
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'p' + seq, item_id: 'tw_bid_shopee:p' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高', purl: 'https://shopee.tw/product/2/' + seq, affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F2%2F' + seq + '&rs=1.abc',
    image: 'https://img2.biggo.com/190x,abc/https://cf.shopee.tw/file/p' + seq, currency: 'TWD', symbol: '$', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'pseller' + seq } }, o); };
  const body = (list, extra) => Object.assign({ result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list }, extra || {});
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const set = (id, name) => item(id, name, 0.9, { type: 'set', category: 'Set', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=' + id }] });
  const x = await mk({ hasTouch: true }); const q = await x.newPage(); watch(q);
  const rowText = () => q.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async () => { await q.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 8000 }); };
  const one = async (it, bodies) => { tw.hits = []; tw.body = u => bodies[qOf(u)] || body([]); fakeItems = [it]; await scanBy(q, () => pick(q)); await settle(); return rowText(); };
  const win = async () => { await q.click('.twrow [data-act="tw-open"]'); await q.waitForSelector('#dlgTw[open]'); await q.waitForTimeout(450);
    const d = await q.evaluate(() => ({ h3: Array.from(document.querySelectorAll('#twBody h3')).map(e => e.textContent).join('|'),
      rows: Array.from(document.querySelectorAll('#twBody .tlist')).map(u => Array.from(u.querySelectorAll('li')).map(li => (li.querySelector('.pr').textContent + ' ' + (li.querySelector('.why') ? li.querySelector('.why').textContent : '')).trim()).join(',')),
      help: Array.from(document.querySelectorAll('#twBody .help')).map(p => p.textContent).join(' // ') }));
    await q.locator('#dlgTw [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400); return d; };
  await openScan(q); await q.locator('[data-act="pick"]').first().focus();
  const ruten = { nindex: 'tw_bid_ruten', store: { name: '露天拍賣' } };

  // --- P1: 周邊 (merchandise, here a sealed spinner pack) is not a loose figure
  let t = await one(item('njo0001', 'Zane', 0.9), { 'LEGO njo001': body([row({ price: 780, title: 'LEGO 樂高 忍者 2504 2113 冰忍 njo001 二手單隻' }),
    row(Object.assign({ price: 1900, title: '樂高 njo001 冰忍 周邊商品 沒拆過 盒子有壓痕' }, ruten)), row(Object.assign({ price: 2200, title: '【測試雜貨】樂高 njo001 冰忍 周邊商品 沒拆過 盒子有壓痕' }, ruten))]) });
  ok('P figure: listings that call themselves 周邊 stay out of the range', t === 'NT$780台灣賣場開價・只找到 1 筆在賣，不能當行情看開價', t);

  // --- P2: a marketplace cut the title in the middle of a second copy of the figure's own number
  t = await one(item('sw0547', 'Darth Revan', 0.9), { 'LEGO sw0547': body([row({ price: 8000, title: 'LEGO 樂高 5002123 達斯瑞文 SW0547 袋裝', is_offline: true })]),
    'LEGO sw547': body([row(Object.assign({ price: 16500, title: '樂高 5002123 達斯瑞文 單隻 sw547 sw054' }, ruten)), row({ price: 9000, title: 'LEGO sw547 sw054 兩隻合照' }), row({ price: 9100, title: 'LEGO sw547 達斯瑞文 sw058' })]) });
  ok('P figure: a cut-off copy of its own number at the very end of the title is not "another number"', t === 'NT$16,500台灣賣場開價・只找到 1 筆在賣，不能當行情看開價', t);
  let d = await win();
  ok('P figure: the same token in the middle of a title, or the start of a different number at the end, still counts as another number', d.h3 === '在賣的（1）|可能不是完整一隻（2）|已下架（1）' && d.rows[1] === 'NT$9,000 標題裡還有別的編號,NT$9,100 標題裡還有別的編號', d.h3 + ' ' + d.rows[1]);

  // --- P3: "poc001/008/014" is a pick-one-of-several listing (Ruten and Yahoo rows never have variant prices)
  t = await one(item('poc001', 'Jack Sparrow', 0.9), { 'LEGO poc001': body([row(Object.assign({ price: 250, title: '樂高 LEGO 神鬼奇航 人偶任選 poc001/008/014/022' }, ruten)), row({ price: 480, title: '樂高 神鬼奇航 poc001、002 兩款' }),
    row({ price: 590, title: '樂高 lego 傑克船長 poc001 單隻' }), row({ price: 600, title: 'LEGO 樂高 神鬼奇航 4192/4195 poc001 傑克船長' }), row({ price: 610, title: '樂高 Lego 4183 傑克船長(神鬼奇航/poc001)' }), row({ price: 620, title: 'LEGO 傑克船長 poc001/4192 含帽子' })]) });
  ok('P figure: a slash list of numbers is set apart; set numbers next to a slash are not', t === 'NT$590～620台灣賣場開價・4 筆在賣・中位數 NT$605看開價', t);

  // --- P4: sets. Parts and single figures that quote the set number
  t = await one(set('10276-1', 'Colosseum'), { 'LEGO 10276': body([row({ price: 44000, title: '樂高 LEGO 10276 羅馬競技場 全新' }), row({ price: 44000, title: '絕版‼️39000【測試小舖】樂高 LEGO 10276 羅馬競技場' }),
    row({ price: 5, title: '【測試積木屋】樂高 LEGO 金磚 淺色 單顆【99563/10279/10276/80105】' }), row({ price: 16, title: '樂高 LEGO 10276 深灰色 手槍 配件 武器 測試款' }),
    row({ price: 60, title: '【測試積木屋】樂高 LEGO 韓索羅 腳 黑色【970c00pb0446/10276/75105】' }), row({ price: 1250, title: '樂高 LEGO 韓索羅 sw0841 二手 10276' })]) });
  ok('P set: parts and single figures that quote the set number are not whole sets', t === 'NT$44,000台灣賣場開價・2 筆在賣，筆數少僅供參考看開價', t);
  d = await win();
  ok('P set window: each of them says why', d.h3 === '在賣的（2）|可能不是完整一盒（4）' && d.rows[1] === 'NT$5 標題裡還有別的編號,NT$16 周邊、拆賣或相容品,NT$60 周邊、拆賣或相容品,NT$1,250 標題裡還有別的編號', d.h3 + ' ' + d.rows[1]);

  // --- P5: what must NOT be set apart: a model code that is part of the set's own name, a price, a piece count and a year, a "not 4xxxx" list; a polybag is its figure
  t = await one(set('42138-1', 'Ford Mustang Shelby GT500'), { 'LEGO 42138': body([row({ price: 5200, title: 'LEGO 樂高 42138 福特野馬 Ford Mustang Shelby GT500 全新未拆' }), row({ price: 5600, title: '樂高 42138 Shelby GT500 特價NT5600' }),
    row({ price: 5900, title: '全新未拆 LEGO 樂高 42138 福特野馬 非 42111 42123 42125 42154' }), row({ price: 6100, title: '樂高 LEGO 42138 Technic 2022年 1466片 特價 6100元 $6100' })]) });
  ok('P set: the set\'s own model name, prices, piece counts and "非 …" lists do not make a listing doubtful', t === 'NT$5,200～6,100台灣賣場開價・4 筆在賣・中位數 NT$5,750看開價', t);
  t = await one(set('30213-1', 'Gandalf at Dol Guldur'), { 'LEGO 30213': body([row({ price: 290, title: 'LEGO 樂高 30213 甘道夫 袋裝(哈比人/lor001)' })]) });
  ok('P set: a polybag listing may carry its figure\'s number', t === 'NT$290台灣賣場開價・只找到 1 筆在賣，不能當行情看開價', t);

  // --- P6: 「零件都有…」 describes a complete set
  t = await one(set('75192-1', 'Millennium Falcon'), { 'LEGO 75192': body([row(Object.assign({ price: 24800, title: '樂高 75192 千年鷹，拆封檢查過，每塊零件都有，正品' }, ruten)), row({ price: 28000, title: 'LEGO 樂高 75192 千年鷹 沒拆過' }), row({ price: 300, title: 'LEGO 75192 千年鷹 零件 補充包' })]) });
  ok('P set: 零件都有 is a whole set, 零件 alone is not', t === 'NT$24,800～28,000台灣賣場開價・2 筆在賣，筆數少僅供參考看開價', t);

  // --- P7: the "only the first page" note: the first search has 1 of 1, the second was rewritten by BigGo (49 results for another word)
  t = await one(item('sh0600', 'Spider-Man', 0.9), { 'LEGO sh0600': body([row({ price: 80, title: '【測試零件】樂高 LEGO 身體 973pb2917c02 sh0600' })]),
    'LEGO sh600': body([row({ price: 900, title: 'LEGO 4600 Police Cruiser' }), row({ price: 950, title: 'LEGO 4600 sh600 假的' })], { is_suggest_query: true, q_suggest: 'lego 4600', total: 49 }) });
  d = await win();
  ok('P the first-page note does not come from a search BigGo rewrote', t === '沒找到確定是完整一隻又還在賣的。另有 1 筆不確定。看開價' && !/只看了 BigGo 排在最前面的一頁/.test(d.help), t + ' // ' + d.help.slice(0, 140));
  const many = n => Array.from({ length: n }, (_, i) => row({ price: 150 + i, title: 'LEGO hp150 Harry Potter 第 ' + (i + 1) + ' 款賣家' }));
  const ads = () => Array.from({ length: 4 }, (_, i) => row({ price: 150 + i, title: 'LEGO hp150 Harry Potter 廣告 ' + i, is_ad: true }));
  t = await one(item('hp150', 'Harry Potter', 0.9), { 'LEGO hp150': body(many(25).concat(ads()), { total: 27 }) });
  d = await win();
  ok('P 27 results, 25 on the page plus 4 ads: the note is shown (ads are not results)', t === 'NT$150～174BigGo 第一頁的開價・25 筆在賣・中位數 NT$162看開價' && /只看了 BigGo 排在最前面的一頁/.test(d.help), t + ' // ' + d.help.slice(0, 140));
  t = await one(item('hp151', 'Ron Weasley', 0.9), { 'LEGO hp151': body(many(25).concat(ads()).map(r => Object.assign({}, r, { title: r.title.replace('hp150', 'hp151') })), { total: 25 }) });
  d = await win();
  ok('P 25 results, all on the page: no note', /25 筆在賣/.test(t) && !/只看了 BigGo 排在最前面的一頁/.test(d.help), t + ' // ' + d.help.slice(0, 140));

  // --- P8: listings without an id are different listings, not copies of one another
  const bare = o => { const r = row(o); delete r.nindex; delete r.oid; delete r.item_id; return r; };
  t = await one(item('col300', 'Fig', 0.9), { 'LEGO col300': body([bare({ price: 300, title: 'LEGO col300 甲' }), bare({ price: 320, title: 'LEGO col300 乙' }), bare({ price: 340, title: 'LEGO col300 丙' })]) });
  ok('P rows without nindex/oid are all counted', t === 'NT$300～340台灣賣場開價・3 筆在賣，筆數少僅供參考看開價', t);
  const half = o => { const r = row(o); delete r.oid; delete r.item_id; return r; };
  t = await one(item('col301', 'Fig', 0.9), { 'LEGO col301': body([half({ price: 500, title: 'LEGO col301 甲' }), half({ price: 520, title: 'LEGO col301 乙' }), half({ price: 520, title: 'LEGO col301 乙' }), row({ price: 540, title: 'LEGO col301 丙', oid: 'same' }), row({ price: 541, title: 'LEGO col301 丙 改價', oid: 'same' })]) });
  ok('P rows with a marketplace but no listing id are all counted; a repeated id and a repeated title+price still count once', t === 'NT$500～540台灣賣場開價・3 筆在賣，筆數少僅供參考看開價', t);
  await x.close();
  }
