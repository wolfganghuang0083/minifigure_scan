  /* ---------- T. what the README and the page say about the BigGo look-up and the thumbnails ---------- */
  {
  reset();
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'o' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0001a Battle Droid', affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + seq + '&rs=1.abc',
    image: 'https://cf.shopee.tw/file/pic' + seq, currency: 'TWD', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'seller' + seq } }, o); };
  const body = list => ({ result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list });
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const asked = () => tw.hits.map(h => qOf(h.url)).join(' | ');
  const rowText = p => p.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 20000 }).catch(() => {}); };
  const setTw = async (p, on) => { await p.click('[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await p.waitForTimeout(450); if (on === true) await p.locator('#sTw').check(); else if (on === false) await p.locator('#sTw').uncheck(); await p.click('#formSettings [type="submit"]'); await p.waitForTimeout(450); };
  const imgHits = [];      // every request to a picture host, with its headers

  const x = await mk({ hasTouch: true });
  for (const h of ['img2.biggo.com', 'img.biggo.com', 'cf.shopee.tw', 'img.yec.tw', 'mall.iopenmall.tw', 'tshop.r10s.com'])
    await x.route('https://' + h + '/**', route => { imgHits.push({ url: route.request().url(), headers: route.request().headers(), type: route.request().resourceType() }); route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }); });
  const p = await x.newPage(); watch(p);

  // --- T1: one picture per allowed host, plus the hosts and paths the page must not read
  const pics = [
    ['https://img2.biggo.com/190x,sAbc/https://gcs.rimg.com.tw/a.jpg', true], ['https://img.biggo.com/ltRp/https://i.example/a.jpg', true],
    ['https://cf.shopee.tw/file/929dbe67', true], ['https://img.yec.tw/ob/image/a.jpg', true], ['https://mall.iopenmall.tw/website/uploads_product/website_1/P1.jpg', true], ['https://tshop.r10s.com/23f/a.jpg', true],
    ['https://img1a.coupangcdn.com/image/vendor_inventory/1920/c1.jpg', false], ['https://img.pchome.com.tw/cs/items/D/000001.jpg', false], ['https://media.etmall.com.tw/nximg/007738/x.jpg', false],
    ['https://cf.shopee.tw/other/929dbe67', false], ['https://img.yec.tw/zz/a.jpg', false], ['https://mall.iopenmall.tw/website/other/P1.jpg', false], ['http://cf.shopee.tw/file/plain-http', false],
  ];
  // 13 rows: 10 on sale (the window lists at most 10 per group) + 3 delisted, so every picture is in the window
  tw.body = u => body(/sw0{1,3}1a$/.test(qOf(u)) && qOf(u) === 'LEGO sw0001a' ? pics.map((pc, i) => row({ price: 300 + i * 5, image: pc[0], is_offline: i >= 10, title: 'LEGO sw0001a Battle Droid 第' + (i + 1) + '筆' })) : []);
  fakeItems = [item('sw0001a', 'Battle Droid', 0.93)];
  await openScan(p); await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(600);
  const card = await rowText(p);
  ok('T1 look-up: two requests (one per spelling), plain GET', tw.hits.length === 2 && asked() === 'LEGO sw0001a | LEGO sw001a' && tw.hits.every(h => h.method === 'GET' && /\/product\?m=cp$/.test(h.url)), asked());
  const hd = tw.hits[0].headers;
  ok('T1 look-up carries no cookie and no Referer, but does carry Origin (README: 瀏覽器自動附上的來源網站)', !hd.cookie && !hd.referer && (hd.origin || '') === new URL(URL0).origin, JSON.stringify({ cookie: hd.cookie || '', referer: hd.referer || '', origin: hd.origin || '' }));
  ok('T1 before 「看開價」 is pressed no picture host has been asked (README: 只在按「看開價」時才讀)', imgHits.length === 0 && /^NT\$300～345/.test(card), imgHits.length + ' :: ' + card);
  await p.locator('.twrow [data-act="tw-open"]').click(); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(500);
  await p.evaluate(() => { const d = document.querySelector('#dlgTw'); d.scrollTop = d.scrollHeight; }); await p.waitForTimeout(700);
  await p.evaluate(() => { const d = document.querySelector('#dlgTw'); d.scrollTop = 0; }); await p.waitForTimeout(300);
  const win = await p.evaluate(() => Array.from(document.querySelectorAll('#twBody .tlist li')).map(li => { const im = li.querySelector('img'); return { img: im ? im.getAttribute('src') : '', ph: !!li.querySelector('.thumb.ph'), t: li.querySelector('.nm').textContent }; }));
  const want = pics.filter(pc => pc[1]).map(pc => pc[0]).sort().join('\n'), got = Array.from(new Set(imgHits.map(h => h.url))).sort().join('\n');
  ok('T1 the window lists all 13 rows; exactly the 6 allowed pictures are shown, the other 7 rows show the icon', win.length === 13 && win.filter(w => w.img).length === 6 && win.filter(w => w.ph && !w.img).length === 7, JSON.stringify(win.map(w => w.img ? 'img' : w.ph ? 'icon' : '?')));
  ok('T1 picture requests went to the allowed hosts and paths only', got === want, got.replace(/\n/g, ' | '));
  ok('T1 picture requests are ordinary image requests: no Referer, no Origin', imgHits.length > 0 && imgHits.every(h => h.type === 'image' && !h.headers.referer && !h.headers.origin), JSON.stringify(imgHits.map(h => [h.type, h.headers.referer || '', h.headers.origin || ''])[0]));
  const wtxt = await p.locator('#twBody').textContent();
  ok('T1 window texts: asking prices, not sold; check title and picture; source and time; goes through BigGo', /這些是賣家現在的開價，不是成交價，也不含運費；請看標題和縮圖確認是不是你要的那一款，沒有縮圖的要點進賣場看。/.test(wtxt) && /資料來源：BigGo 比價 ↗，今天 \d\d:\d\d 查詢。價格由各賣場提供，以賣場頁面為準；點商品會經由 BigGo 開啟賣場頁面。/.test(wtxt) && /這些商品已經下架，價格是當時的開價，不代表有成交。/.test(wtxt), wtxt.slice(0, 120));
  await p.locator('#dlgTw [data-act="close-dlg"]').first().click(); await p.waitForTimeout(450);

  // --- T2: same number again within 30 minutes: nothing is asked (rescan and history)
  const n2 = tw.hits.length;
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(400);
  const afterRescan = tw.hits.length;
  await p.evaluate(() => { location.hash = '#history'; }); await p.waitForSelector('[data-act="hist-open"]'); await p.waitForTimeout(300);
  await p.locator('[data-act="hist-open"]').first().click(); await p.waitForSelector('#results .twrow'); await settle(p); await p.waitForTimeout(400);
  ok('T2 a complete answer is reused: rescan and history open within 30 minutes ask nothing', afterRescan === n2 && tw.hits.length === n2 && /^NT\$300～345/.test(await rowText(p)), n2 + ',' + afterRescan + ',' + tw.hits.length);

  // --- T3: every request fails: two requests (one per spelling), no retry; the next scan asks again
  tw.hits = []; tw.mode = 'fail';
  fakeItems = [item('sw0585', 'Stormtrooper', 0.9)]; await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(3000);
  const fail1 = tw.hits.length, failRow = await rowText(p);
  ok('T3 a failed look-up: two requests in all, none repeated, the row says it could not be read', fail1 === 2 && asked() === 'LEGO sw0585 | LEGO sw585' && /^讀不到台灣賣場的開價，可以到 BigGo 看。/.test(failRow), asked() + ' :: ' + failRow);
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(500);
  ok('T3 (records behaviour) the next scan of the same number asks again', tw.hits.length === 4, String(tw.hits.length));

  // --- T4: a partial answer (one spelling unreadable) is shown, and the same number IS asked again within 30 minutes
  tw.hits = []; tw.mode = 'ok';
  tw.body = u => qOf(u) === 'LEGO sw0002' ? body([row({ price: 250, title: 'LEGO sw0002 Boba Fett' })]) : '<html>no</html>';
  fakeItems = [item('sw0002', 'Boba Fett', 0.9)]; await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(500);
  const part1 = tw.hits.length, partRow = await rowText(p);
  await p.locator('.twrow [data-act="tw-open"]').click(); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(450);
  const partNote = /有一種編號寫法這次沒查到，結果可能不全。/.test(await p.locator('#twBody').textContent());
  await p.locator('#dlgTw [data-act="close-dlg"]').first().click(); await p.waitForTimeout(450);
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(500);
  ok('T4 partial answer: shown with a note in the window', part1 === 2 && /^NT\$250/.test(partRow) && partNote, part1 + ' ' + partRow + ' note=' + partNote);
  ok('T4 (records behaviour) partial answer: a rescan seconds later sends both spellings again', tw.hits.length === 4 && asked() === 'LEGO sw0002 | LEGO sw002 | LEGO sw0002 | LEGO sw002', asked());

  // --- T5: switch off: no request to BigGo, no price row, no picture; the look-up links stay
  tw.body = u => body([row({ price: 410, title: 'LEGO sw0811 Rey' }), row({ price: 430, title: 'LEGO sw811 Rey' })]);
  await setTw(p, false);
  tw.hits = []; imgHits.length = 0;
  fakeItems = [item('sw0811', 'Rey', 0.9)]; await scanBy(p, () => pick(p)); await p.waitForTimeout(1500);
  const links = await p.evaluate(() => Array.from(document.querySelectorAll('#results .market a')).map(a => a.textContent.trim()));
  await p.evaluate(() => { location.hash = '#history'; }); await p.waitForSelector('[data-act="hist-open"]'); await p.waitForTimeout(300);
  await p.locator('[data-act="hist-open"]').nth(1).click(); await p.waitForSelector('#resHead'); await p.waitForTimeout(1200);
  ok('T5 switch off: scan and history open ask BigGo nothing, no price row, no picture request', tw.hits.length === 0 && imgHits.length === 0 && await p.locator('#results .twrow').count() === 0 && await p.locator('[data-act="tw-open"]').count() === 0, tw.hits.length + ' ' + imgHits.length);
  ok('T5 switch off: the look-up links are still there (README: 底下的查價連結還在)', links.length === 7 && /BigGo 比價/.test(links[0]) && /BrickLink 成交價/.test(links[5]) && /BrickEconomy 估值/.test(links[6]), links.join(' | '));
  const about = (await p.locator('#dlgSettings .about').textContent()).replace(/\s+/g, ' ');
  ok('T5 about text names the picture hosts and says how to switch off', /按「看開價」時，商品縮圖直接向 BigGo 和賣場（蝦皮、Yahoo 拍賣、iOPEN Mall、樂天市場）的圖片主機讀取，它們看得到你的 IP 位址。BigGo 沒有正式開放這個查詢，哪天讀不到時只會剩下連結。不想查可以在上面關掉。/.test(about), about.slice(0, 80));

  // --- T6: order of the settings form, and its size at 320 px
  await p.setViewportSize({ width: 320, height: 640 });
  await p.click('[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await p.waitForTimeout(450);
  const form = await p.evaluate(() => { const y = s => Math.round(document.querySelector(s).getBoundingClientRect().top); const d = document.querySelector('#dlgSettings'), b = document.querySelector('#sTw').getBoundingClientRect();
    return { api: y('#sApi'), test: y('[data-act="api-test"]'), tw: y('#sTw'), save: y('#formSettings [type="submit"]'), box: [Math.round(b.width), Math.round(b.height)], over: d.scrollWidth - d.clientWidth }; });
  ok('T6 settings order: address, test buttons, BigGo switch, save', form.api < form.test && form.test < form.tw && form.tw < form.save, JSON.stringify(form));
  ok('T6 at 320 px the switch is a 22 px box and the settings window does not scroll sideways', form.box[0] === 22 && form.box[1] === 22 && form.over <= 0, JSON.stringify(form));
  await p.screenshot({ path: OUT + '/t-settings-320.png' });
  await p.locator('#dlgSettings [data-act="close-dlg"]').first().click(); await p.waitForTimeout(400);
  await p.setViewportSize({ width: 390, height: 844 });

  // --- T7: the switch is off; "clear all data" puts it back on (the default)
  const offBefore = await p.evaluate(() => JSON.parse(localStorage.getItem('mfs.settings')).tw);
  await p.click('[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await p.waitForTimeout(450);
  await p.locator('[data-act="wipe"]').click(); await askClick(p, 0);
  await p.waitForLoadState('load'); await p.waitForTimeout(800);
  const stored = await p.evaluate(() => localStorage.getItem('mfs.settings'));
  await p.click('[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await p.waitForTimeout(450);
  const onAfter = await p.locator('#sTw').isChecked();
  ok('T7 (records behaviour) after 清除全部資料 the look-up switch is on again', offBefore === false && stored === null && onAfter === true, JSON.stringify([offBefore, stored, onAfter]));
  await x.close();
  }
