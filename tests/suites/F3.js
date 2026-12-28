  /* ---------- V3. more states of the price row ---------- */
  {
  // helpers; every outside host that is not one of the fakes is aborted
  let vseq = 0;
  const vrow = o => { vseq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'v' + vseq, item_id: 'tw_bid_shopee:v' + vseq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0585 Clone Trooper', purl: 'https://shopee.tw/product/1/' + vseq, affurl: '/r/?i=tw_bid_shopee&id=' + vseq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + vseq + '&rs=1.abc',
    image: 'https://cf.shopee.tw/file/tw-' + vseq, currency: 'TWD', symbol: '$', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + vseq, username: 'seller' + vseq } }, o); };
  const vbody = list => ({ result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list });
  const vq = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const vblocked = [];
  const VFAKED = ['api.brickognize.com', 'cdn.rebrickable.com', 'storage.googleapis.com', 'api.biggo.com', 'img2.biggo.com', 'img.biggo.com', 'cf.shopee.tw', 'img.yec.tw', 'mall.iopenmall.tw', 'tshop.r10s.com', 'evil.example'];
  const vmk = async opts => {
    const ctx = await mk(opts);
    await ctx.route('**/*', route => {
      let h = '';
      try { h = new URL(route.request().url()).hostname; } catch (e) {}
      if (h === 'localhost' || h === '127.0.0.1' || VFAKED.indexOf(h) >= 0) return route.fallback();
      vblocked.push(route.request().url());
      return route.abort();
    });
    return ctx;
  };
  const vrowText = p => p.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const vsettle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 30000 }); };
  const vfocus = p => p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + ']' : '') + (a.tagName === 'A' ? '(' + a.textContent.trim() + ' in ' + a.parentElement.className + ')' : '') : 'none'; });
  const vnote = (name, v) => results.push('NOTE ' + name + ' :: ' + (typeof v === 'string' ? v : JSON.stringify(v)));
  const vfig = (id, price) => { fakeItems = [item(id, 'Fig ' + id, 0.9)]; tw.body = u => vbody([vrow({ price: price || 500, title: 'LEGO ' + vq(u).slice(5) + ' fig' })]); };
  const vset = (id, name) => item(id, name, 0.9, { type: 'set', category: 'Star Wars', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=' + id }] });
  const vsetTw = async (pg, on) => { await pg.click('[data-act="settings"]'); await pg.waitForSelector('#dlgSettings[open]'); await pg.waitForTimeout(450); if (on) await pg.locator('#sTw').check({ force: true }); else await pg.locator('#sTw').uncheck({ force: true }); await pg.click('#formSettings [type="submit"]'); await pg.waitForFunction(() => !document.querySelector('#dlgSettings').open); };
  reset();
  const x = await vmk({ hasTouch: true }); const p = await x.newPage(); watch(p);
  await openScan(p);
  await p.evaluate(() => { window.__sr = []; const el = document.querySelector('#sr'); new MutationObserver(() => window.__sr.push([Math.round(performance.now()), el.textContent])).observe(el, { childList: true, characterData: true, subtree: true }); });
  const srLog = () => p.evaluate(() => { const l = window.__sr; window.__sr = []; return l; });
  const priceSaid = log => log.filter(e => /^台灣賣場開價/.test(e[1])).length;

  // the same figure scanned again while its look-up is out: still two requests, the price is announced once
  tw.delay = 1200; tw.hits = []; vfig('sw0810', 660); await scanBy(p, () => pick(p)); await scanBy(p, () => pick(p)); await srLog(); await vsettle(p); await p.waitForTimeout(3300);
  let log = await srLog();
  ok('V3 same figure scanned again while pending: two requests, price shown, announced once', tw.hits.length === 2 && /^NT\$660/.test(await vrowText(p)) && priceSaid(log) === 1, tw.hits.length + ' ' + JSON.stringify(log.filter(e => e[1]).map(e => e[1].slice(0, 12))));
  // crop and rescan while pending
  tw.delay = 2500; tw.hits = []; vfig('hp205', 650); await scanBy(p, () => pick(p));
  await p.click('[data-act="crop"]'); await p.waitForSelector('[data-act="crop-preset"]');
  await p.click('[data-act="crop-preset"][data-i="c"]'); await scanBy(p, () => p.click('[data-act="crop-go"]')); await srLog();
  await vsettle(p); await p.waitForTimeout(3300); log = await srLog();
  ok('V3 crop-and-rescan while pending: one request, price shown, announced once', tw.hits.length === 1 && /^NT\$650/.test(await vrowText(p)) && priceSaid(log) === 1, tw.hits.length + ' ' + await vrowText(p) + ' ' + priceSaid(log));
  // the answer comes while the settings window is open, which is then closed: the price is announced once the window is gone
  tw.delay = 1200; vfig('hp202', 620); await scanBy(p, () => pick(p)); await srLog();
  await p.click('[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await p.waitForTimeout(3600);
  log = await srLog();
  const inDlg = await p.evaluate(() => ({ row: document.querySelector('#results .twrow').textContent, focusIn: document.querySelector('#dlgSettings').contains(document.activeElement) }));
  ok('V3 a window is open when the price would be read out: nothing is announced, focus stays in the window, the row behind is updated', priceSaid(log) === 0 && inDlg.focusIn && /^NT\$620/.test(inDlg.row), JSON.stringify(inDlg) + ' ' + priceSaid(log));
  await p.keyboard.press('Escape'); await p.waitForTimeout(450);
  // cropping when the price would be read out
  tw.delay = 600; vfig('hp204', 640); await scanBy(p, () => pick(p)); await vsettle(p); await p.waitForTimeout(150); await srLog();
  await p.click('[data-act="crop"]'); await p.waitForSelector('[data-act="crop-cancel"]'); await p.waitForTimeout(3000);
  log = await srLog();
  await p.click('[data-act="crop-cancel"]'); await p.waitForTimeout(300);
  ok('V3 cropping when the price would be read out: not announced, the row is right after cancelling', priceSaid(log) === 0 && /^NT\$640/.test(await vrowText(p)), priceSaid(log) + ' ' + await vrowText(p));

  // the switch goes off and on again while the first request is still out: the look-up carries on, two requests in all
  tw.delay = 3500; tw.hits = []; vfig('sw0822', 705); await scanBy(p, () => pick(p));
  await vsetTw(p, false); await vsetTw(p, true); const mid = tw.hits.length;
  await vsettle(p); await p.waitForTimeout(300);
  ok('V3 switched off and on again while the first request is out: both spellings asked once each, price shown', mid === 1 && tw.hits.length === 2 && /^NT\$705/.test(await vrowText(p)), mid + ' -> ' + tw.hits.map(h => vq(h.url)).join(' | ') + ' ' + await vrowText(p));
  // switched off while pending, then a different figure with the switch on again: no stale state
  tw.delay = 0; tw.hits = []; vfig('sw0823', 706); await scanBy(p, () => pick(p)); await vsettle(p);
  ok('V3 after that, the next figure is looked up normally', /^NT\$706/.test(await vrowText(p)) && tw.hits.length === 2 && await p.evaluate(() => Object.keys(twPending).length) === 0, await vrowText(p) + ' ' + tw.hits.length);

  // a failure, then the same figure again: asked again; nothing left pending
  tw.mode = 'fail'; tw.hits = []; vfig('hp301', 710); await scanBy(p, () => pick(p)); await vsettle(p);
  const r1 = await vrowText(p), n1 = tw.hits.length; tw.mode = 'ok';
  await scanBy(p, () => pick(p)); await vsettle(p);
  ok('V3 failure then rescan: asked once more, the price shows, nothing left pending', /^讀不到/.test(r1) && n1 === 1 && tw.hits.length === 2 && /^NT\$710/.test(await vrowText(p)) && await p.evaluate(() => Object.keys(twPending).length) === 0, [r1, n1, tw.hits.length, await vrowText(p)].join(' | '));

  // 30-minute boundary for a complete answer (the clock the page uses is moved forward)
  tw.hits = []; vfig('hp303', 715); await scanBy(p, () => pick(p)); await vsettle(p);
  await p.evaluate(() => { twKnown['fig:hp303'].at -= 29 * 60 * 1000; });
  await scanBy(p, () => pick(p)); await p.waitForTimeout(300); const at29 = tw.hits.length;
  await p.evaluate(() => { twKnown['fig:hp303'].at -= 2 * 60 * 1000; });
  await scanBy(p, () => pick(p)); await p.waitForTimeout(500);
  ok('V3 a complete answer is reused at 29 minutes and asked again at 31', at29 === 1 && tw.hits.length === 2, at29 + ' -> ' + tw.hits.length);
  await x.close();

  // 320 px: the new sentences fit in the fixed row
  const y = await vmk({ hasTouch: true, viewport: { width: 320, height: 640 } }); const r = await y.newPage(); watch(r);
  await openScan(r);
  const fit = () => r.evaluate(() => { const w = document.querySelector('#results .twrow'), s = w.querySelector('.sm'), b = w.querySelector('.btn'); return { h: Math.round(w.getBoundingClientRect().height), whole: s.scrollHeight <= s.clientHeight + 1, btn: b ? Math.round(b.getBoundingClientRect().height) : 0, over: document.documentElement.scrollWidth - document.documentElement.clientWidth, t: s.textContent }; });
  tw.delay = 0; tw.body = u => vq(u) === 'LEGO sh0106' ? '<html>' : vbody([]);
  fakeItems = [item('sh0106', 'Hawkeye', 0.9)]; await scanBy(r, () => pick(r)); await vsettle(r);
  let f = await fit();
  ok('V3 320px: "one spelling not read, the other empty" fits in the row', f.h === 76 && f.whole && f.btn >= 44 && f.over <= 0 && /^有一種編號寫法這次沒查到/.test(f.t), JSON.stringify(f));
  const odd = [], off = []; for (let i = 0; i < 60; i++) { odd.push(vrow({ price: 100 + i, title: 'LEGO sw0002 鑰匙圈 第' + i + '款' })); off.push(vrow({ price: 900 + i, title: 'LEGO sw002 Boba Fett ' + i, is_offline: true })); }
  tw.body = u => vbody(vq(u) === 'LEGO sw0002' ? odd : off); fakeItems = [item('sw0002', 'Boba Fett', 0.9)]; await scanBy(r, () => pick(r)); await vsettle(r);
  f = await fit();
  ok('V3 320px: "nothing whole on sale" with 60 + 60 fits in the row', f.h === 76 && f.whole && f.btn >= 44 && f.over <= 0 && f.t === '沒找到確定是完整一隻又還在賣的。另有 60 筆不確定、60 筆已下架。', JSON.stringify(f));
  await r.locator('#results .twrow').screenshot({ path: path.join(OUT, 'v3-row-none-320' + (process.env.TAG || '') + '.png') });
  await y.close();
  ok('V3 no request left localhost except to the fakes', vblocked.length === 0, vblocked.join(' '));
  }
