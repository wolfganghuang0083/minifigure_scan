  /* ---------- X1. which thumbnail addresses are accepted, from the answer to the window ---------- */
  {
  reset();
  const HOSTILE = require('../fixtures/hostile-images.js');
  const ALLOW = { 'img2.biggo.com': '/', 'img.biggo.com': '/', 'cf.shopee.tw': '/file/', 'img.yec.tw': '/ob/', 'mall.iopenmall.tw': '/website/uploads_product/', 'tshop.r10s.com': '/' };
  const inside = s => { try { const u = new URL(s); return u.protocol === 'https:' && u.port === '' && !u.username && !u.password && Object.prototype.hasOwnProperty.call(ALLOW, u.hostname) && u.pathname.indexOf(ALLOW[u.hostname]) === 0; } catch (e) { return false; } };
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'o' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0585 Clone Trooper', affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + seq + '&rs=1.abc',
    image: 'https://cf.shopee.tw/file/' + seq, currency: 'TWD', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'seller' + seq } }, o); };
  const body = list => ({ result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list });
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const rowText = p => p.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 20000 }).catch(() => {}); };
  // every request to one of the six hosts (any port, any path) or to anything that is not localhost / a faked API is recorded here
  let imgSeen = [], imgMode = 'ok';
  const spy = async ctx => {
    await ctx.route(u => Object.prototype.hasOwnProperty.call(ALLOW, u.hostname) || /shopee|biggo\.com$|yec\.tw|iopenmall|r10s/.test(u.hostname) && u.hostname !== 'api.biggo.com', async route => {
      const r = route.request(); let h = {}; try { h = await r.allHeaders(); } catch (e) { h = r.headers(); }
      imgSeen.push({ url: r.url(), type: r.resourceType(), headers: h });
      if (imgMode === 'fail') return route.abort('failed');
      if (imgMode === '404') return route.fulfill({ status: 404, contentType: 'text/html', body: 'no' });
      if (imgMode === 'html') return route.fulfill({ status: 200, contentType: 'text/html', body: '<html>not a picture</html>' });
      return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG });
    });
  };
  const openWin = async p => { await p.locator('.twrow [data-act="tw-open"]').click(); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(700); };
  const closeWin = async p => { await p.locator('#dlgTw .dlg-foot [data-act="close-dlg"]').click(); await p.waitForFunction(() => !document.querySelector('#dlgTw').open); };

  // --- T1: hostile image values, ten per scan (the window lists at most ten per group)
  const x = await mk({ hasTouch: true }); await spy(x); const p = await x.newPage(); watch(p);
  await openScan(p);
  // the page's own function, asked directly in the browser's URL parser
  const direct = await p.evaluate(vals => vals.map(v => { try { return twImg(v); } catch (e) { return 'THREW ' + e.message; } }), HOSTILE.map(h => h[1]));
  const wrongDirect = HOSTILE.map((h, i) => ({ label: h[0], want: h[2], out: direct[i] })).filter(o => /^THREW/.test(o.out) || (o.out ? 'in' : 'out') !== o.want || (o.out && !inside(o.out)));
  ok('X1 twImg in the browser: every hostile value is rejected or stays on an allowed host, default port, picture path (' + HOSTILE.length + ' values)', wrongDirect.length === 0, wrongDirect.map(o => o.label + ' -> ' + String(o.out).slice(0, 70)).join(' | '));
  const lazyBefore = [];
  const srcs = [], phs = [];
  for (let b = 0; b * 10 < HOSTILE.length; b++) {
    const part = HOSTILE.slice(b * 10, b * 10 + 10), id = 'hp' + (100 + b);
    tw.hits = []; tw.body = () => body(part.map((h, i) => row({ title: 'LEGO ' + id + ' Harry 第' + (b * 10 + i) + '款', price: 500 + i, image: h[1] })));
    fakeItems = [item(id, 'Harry ' + b, 0.9)];
    const before = imgSeen.length;
    await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(400);
    lazyBefore.push(imgSeen.length - before);
    await openWin(p);
    const got = await p.evaluate(() => Array.from(document.querySelectorAll('#twBody .tlist li')).map(li => { const im = li.querySelector('img'); return { src: im ? im.getAttribute('src') : '', ph: !!li.querySelector('.thumb.ph'), lazy: im ? im.getAttribute('loading') : '', rp: im ? im.getAttribute('referrerpolicy') : '' }; }));
    got.forEach((g, i) => { srcs.push({ label: part[i] ? part[i][0] : '?', src: g.src, lazy: g.lazy, rp: g.rp }); if (g.ph) phs.push(part[i] ? part[i][0] : '?'); });
    await closeWin(p);
  }
  const rendered = srcs.filter(s => s.src);
  const outsideSrc = rendered.filter(s => !inside(s.src)), outsideReq = imgSeen.filter(r => !inside(r.url));
  ok('X1 all ' + HOSTILE.length + ' hostile rows were listed', srcs.length === HOSTILE.length, String(srcs.length));
  ok('X1 no <img> in the window points outside the six hosts\' picture paths (default port)', outsideSrc.length === 0, outsideSrc.map(s => s.label + ' -> ' + s.src.slice(0, 80)).join(' | '));
  ok('X1 no request left for anything outside the six hosts\' picture paths (default port)', outsideReq.length === 0, outsideReq.map(r => r.url.slice(0, 80)).join(' | '));
  ok('X1 nothing went to evil.example or to a host the harness does not fake', reqs.filter(r => /evil\.example/.test(r.url)).length === 0 && stray.length === 0, reqs.filter(r => /evil\.example/.test(r.url)).map(r => r.url).concat(stray).join(' | ').slice(0, 300));
  ok('X1 every thumbnail is lazy and has referrerpolicy=no-referrer', rendered.every(s => s.lazy === 'lazy' && s.rp === 'no-referrer'), JSON.stringify(rendered.filter(s => s.lazy !== 'lazy' || s.rp !== 'no-referrer').slice(0, 3)));
  ok('X1 no thumbnail is requested before the window is opened (scan and price row only)', lazyBefore.every(n => n === 0), lazyBefore.join(','));
  const want = HOSTILE.filter(h => h[2] === 'in').length;
  ok('X1 the values that stay inside are shown as pictures (' + want + '), the rest as the placeholder icon', rendered.length === want && phs.length === HOSTILE.length - want, rendered.length + ' pictures, ' + phs.length + ' placeholders');
  console.log('INFO X1 requests seen for thumbnails: ' + imgSeen.length + '; ports seen: ' + Array.from(new Set(imgSeen.map(r => new URL(r.url).port || '(default)'))).join(','));

  // --- T2: what goes along with a thumbnail request
  await x.addCookies([{ name: 'sid', value: 'made-up', domain: 'cf.shopee.tw', path: '/', secure: true, sameSite: 'None' }]);
  imgSeen = []; tw.hits = [];
  tw.body = () => body([1, 2, 3].map(i => row({ title: 'LEGO sw0585 Clone 第' + i + '款', price: 400 + i, image: 'https://cf.shopee.tw/file/tw-' + i })).concat([row({ title: 'LEGO sw0585 Clone Yahoo', price: 410, image: 'https://img.yec.tw/ob/image/y.jpg', store: { name: 'Yahoo拍賣' } })]));
  fakeItems = [item('sw0585', 'Clone Trooper', 0.9)];
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(400);
  const sentToBigGo = tw.hits.map(h => qOf(h.url)).join(' | ');
  await openWin(p);
  const hd = imgSeen.map(r => r.headers);
  ok('X1 thumbnail requests carry no Referer and no Origin', imgSeen.length === 4 && hd.every(h => !h.referer && !h.origin), imgSeen.length + ' ' + JSON.stringify(hd.map(h => ({ referer: h.referer || '', origin: h.origin || '' }))));
  ok('X1 thumbnail requests are image requests', imgSeen.every(r => r.type === 'image'), JSON.stringify(imgSeen.map(r => r.type)));
  console.log('INFO X1 header names on a thumbnail request: ' + Object.keys(hd[0] || {}).sort().join(', '));
  console.log('INFO X1 cookie header on thumbnail requests (a made-up cookie was stored for cf.shopee.tw): ' + JSON.stringify(imgSeen.map(r => new URL(r.url).hostname + ' ' + (r.headers.cookie || '(none)'))));
  console.log('INFO X1 the search itself asked: ' + sentToBigGo + '; thumbnail URLs do not contain the number: ' + imgSeen.every(r => !/sw0?585/i.test(r.url)));
  await closeWin(p);

  // --- T3: a picture that cannot be loaded: placeholder, same row height, one request each
  const heights = async () => p.evaluate(() => Array.from(document.querySelectorAll('#twBody .tlist .tl')).map(e => Math.round(e.getBoundingClientRect().height)));
  await openWin(p); const hOk = await heights(); await closeWin(p);
  const res3 = {};
  for (const mode of ['fail', '404', 'html']) {
    imgMode = mode; imgSeen = []; tw.hits = [];
    tw.body = () => body([1, 2, 3].map(i => row({ title: 'LEGO sw0585 Clone 第' + i + '款', price: 400 + i, image: 'https://cf.shopee.tw/file/' + mode + '-' + i })).concat([row({ title: 'LEGO sw0585 Clone Yahoo', price: 410, image: 'https://img.yec.tw/ob/image/' + mode + '.jpg', store: { name: 'Yahoo拍賣' } })]));
    await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
    await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(300);
    await openWin(p); await p.waitForTimeout(2500);
    const st = await p.evaluate(() => ({ imgs: document.querySelectorAll('#twBody .tlist img').length, ph: document.querySelectorAll('#twBody .tlist .thumb.ph').length, svg: document.querySelectorAll('#twBody .tlist .thumb.ph svg').length }));
    const per = {}; imgSeen.forEach(r => { per[r.url] = (per[r.url] || 0) + 1; });
    res3[mode] = { st, heights: await heights(), per: Object.values(per) };
    await closeWin(p);
  }
  imgMode = 'ok';
  ok('X1 a picture that fails (connection, 404, not a picture) becomes the placeholder icon', ['fail', '404', 'html'].every(m => res3[m].st.imgs === 0 && res3[m].st.ph === 4 && res3[m].st.svg === 4), JSON.stringify(res3));
  ok('X1 a failed picture is asked for once, not again', ['fail', '404', 'html'].every(m => res3[m].per.length === 4 && res3[m].per.every(n => n === 1)), JSON.stringify(Object.keys(res3).map(m => res3[m].per)));
  ok('X1 rows keep their height when the picture fails', ['fail', '404', 'html'].every(m => JSON.stringify(res3[m].heights) === JSON.stringify(hOk)), JSON.stringify(hOk) + ' vs ' + JSON.stringify(res3.fail.heights));

  // --- T4: the sample answers for sw0585: how many rows get a picture now
  const { sw0585, sw585, s75810 } = require('../fixtures/biggo.js');
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  imgSeen = []; tw.hits = []; tw.body = u => /sw585$/.test(qOf(u)) ? sw585 : sw0585;
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(300);
  const realRow = await rowText(p);
  await openWin(p); await p.waitForTimeout(600);
  const realSt = await p.evaluate(() => ({ rows: document.querySelectorAll('#twBody .tlist li').length, imgs: document.querySelectorAll('#twBody .tlist img').length, ph: document.querySelectorAll('#twBody .tlist .thumb.ph').length, hosts: Array.from(document.querySelectorAll('#twBody .tlist img')).map(i => new URL(i.src).hostname) }));
  const hostCount = {}; realSt.hosts.forEach(h => { hostCount[h] = (hostCount[h] || 0) + 1; });
  console.log('INFO X1 sample sw0585 answers: card "' + realRow + '"; window rows ' + realSt.rows + ', with a picture ' + realSt.imgs + ', placeholder ' + realSt.ph + '; hosts ' + JSON.stringify(hostCount) + '; thumbnail requests ' + imgSeen.length);
  ok('X1 sample sw0585 answers: the card gives their range and median, and every listed row has a picture from an allowed host', /^NT\$430～620\s*台灣賣場開價・5 筆在賣・中位數 NT\$505/.test(realRow) && realSt.rows >= 12 && realSt.imgs === realSt.rows && imgSeen.every(r => inside(r.url)), realRow + ' :: ' + JSON.stringify(realSt).slice(0, 200));
  await closeWin(p);
  fakeItems = [item('75810-1', 'The Upside Down', 0.9, { type: 'set', category: 'Stranger Things', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1' }] })];
  imgSeen = []; tw.hits = []; tw.body = () => s75810;
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(300);
  const setRow = await rowText(p);
  await openWin(p); await p.waitForTimeout(600);
  const setSt = await p.evaluate(() => ({ rows: document.querySelectorAll('#twBody .tlist li').length, imgs: document.querySelectorAll('#twBody .tlist img').length, ph: document.querySelectorAll('#twBody .tlist .thumb.ph').length }));
  console.log('INFO X1 sample 75810 answer: card "' + setRow + '"; window rows ' + setSt.rows + ', with a picture ' + setSt.imgs + ', placeholder ' + setSt.ph + '; thumbnail requests at once ' + imgSeen.length);
  ok('X1 sample 75810 answer: the range and median of the nine whole sets on the first page', /^NT\$17,200～27,500\s*BigGo 第一頁的開價・9 筆在賣・中位數 NT\$21,300/.test(setRow), setRow);
  await closeWin(p);

  // --- T5: with the switch off nothing is asked and no thumbnail host is contacted
  await p.click('[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await p.waitForTimeout(450); await p.locator('#sTw').uncheck(); await p.click('#formSettings [type="submit"]'); await p.waitForTimeout(450);
  imgSeen = []; tw.hits = [];
  fakeItems = [item('sw0585', 'Clone Trooper', 0.9)]; tw.body = u => /sw585$/.test(qOf(u)) ? sw585 : sw0585;
  await scanBy(p, () => pick(p)); await p.waitForTimeout(1500);
  ok('X1 switch off: a scan asks BigGo nothing, shows no price row and contacts no thumbnail host', tw.hits.length === 0 && imgSeen.length === 0 && await p.locator('#results .twrow').count() === 0 && await p.locator('[data-act="tw-open"]').count() === 0, tw.hits.length + ' / ' + imgSeen.length);
  // the window's old content is still in the (closed) dialog: it must not load anything either
  const left = await p.evaluate(() => document.querySelectorAll('#twBody img').length);
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(800);
  ok('X1 switch off: pictures left in the closed window are not fetched', imgSeen.length === 0, left + ' <img> left in #twBody, requests ' + imgSeen.length);
  await x.close();

  // --- T6: the window is open in this tab when another tab switches the prices off
  const x2 = await mk({ hasTouch: true, viewport: { width: 320, height: 480 } }); await spy(x2); const a = await x2.newPage(); watch(a); const bTab = await x2.newPage(); watch(bTab);
  imgSeen = []; tw.hits = [];
  const many = n => { const out = []; for (let i = 0; i < n; i++) out.push(row({ title: 'LEGO sw0585 Clone Trooper 樂高 星際大戰 複製人士兵 全新未組 夾鏈袋裝 附武器 台北可面交 超商取貨付款 賣場另有其他人偶 歡迎合併結帳 第' + i + '款', price: 500 + i, image: 'https://cf.shopee.tw/file/on-' + i })); for (let i = 0; i < n; i++) out.push(row({ title: 'LEGO sw0585 Clone Trooper 樂高 星際大戰 複製人士兵 身體 全新未組 夾鏈袋裝 台北可面交 超商取貨付款 賣場另有其他商品 歡迎合併結帳 第' + i + '款', price: 100 + i, image: 'https://cf.shopee.tw/file/odd-' + i })); for (let i = 0; i < n; i++) out.push(row({ title: 'LEGO sw0585 Clone Trooper 樂高 星際大戰 複製人士兵 二手 夾鏈袋裝 附武器 台北可面交 超商取貨付款 賣場另有其他人偶 歡迎合併結帳 下架 第' + i + '款', price: 300 + i, is_offline: true, image: 'https://img.yec.tw/ob/off-' + i })); return out; };
  tw.body = u => body(/sw585$/.test(qOf(u)) ? [] : many(10));
  fakeItems = [item('sw0585', 'Clone Trooper', 0.9)];
  await openScan(a); await openScan(bTab);
  await a.bringToFront(); await scanBy(a, () => pick(a)); await settle(a); await a.waitForTimeout(300);
  await openWin(a); await a.waitForTimeout(800);
  const atOpen = imgSeen.length, total = await a.evaluate(() => document.querySelectorAll('#twBody .tlist img').length);
  await bTab.evaluate(() => { const s = JSON.parse(localStorage.getItem('mfs.settings') || '{}'); s.tw = false; localStorage.setItem('mfs.settings', JSON.stringify(s)); });
  await a.waitForTimeout(600);
  const stOff = await a.evaluate(() => ({ tw: settings.tw, row: !!document.querySelector('#results .twrow'), open: document.querySelector('#dlgTw').open, imgs: document.querySelectorAll('#twBody .tlist img').length, scrollH: document.querySelector('#dlgTw').scrollHeight, clientH: document.querySelector('#dlgTw').clientHeight }));
  await a.evaluate(() => { const d = document.querySelector('#dlgTw'); d.scrollTop = d.scrollHeight; }); await a.waitForTimeout(1200);
  const afterScroll = imgSeen.length;
  console.log('INFO X1 two tabs: ' + total + ' pictures in the window, ' + atOpen + ' fetched when it opened; other tab switched off -> ' + JSON.stringify(stOff) + '; fetched after scrolling the still-open window: ' + (afterScroll - atOpen));
  ok('X1 another tab switches the prices off while the window is open: no further thumbnail is fetched afterwards', afterScroll === atOpen, 'fetched at open ' + atOpen + ' of ' + total + ', after the switch-off and a scroll ' + afterScroll + '; window still open: ' + stOff.open);
  await x2.close();
  }
