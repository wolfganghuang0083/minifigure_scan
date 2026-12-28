  /* ---------- V4. the price row while only one of the two spellings has been read ---------- */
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
  const y = await vmk({ hasTouch: true }); const a = await y.newPage(); watch(a);
  await openScan(a);
  const b = await y.newPage(); watch(b); await openScan(b); await a.bringToFront();
  // a result whose answer is older than 30 minutes is on screen; the other tab only edits the parts checklist
  tw.delay = 0; tw.hits = []; vfig('sw0840', 800); await scanBy(a, () => pick(a)); await vsettle(a);
  await a.evaluate(() => { twKnown['fig:sw0840'].at -= 31 * 60 * 1000; });
  const h0 = tw.hits.length;
  await b.evaluate(() => { localStorage.setItem('mfs.build', JSON.stringify({ sw0001: { 'a|1': 5 } })); }); await a.waitForTimeout(900);
  ok('V4 an unrelated change in another tab does not make this tab ask BigGo again for an older answer', tw.hits.length === h0, h0 + ' -> ' + tw.hits.length + ' ' + tw.hits.slice(h0).map(h => vq(h.url)).join(' | '));
  await y.close();
  // a result replaced by another scan while its first spelling is out: what is kept for later
  const x = await vmk({ hasTouch: true }); const p = await x.newPage(); watch(p);
  await openScan(p);
  tw.delay = 900; tw.hits = []; vfig('sw0811', 670); await scanBy(p, () => pick(p));
  fakeItems = [item('sw0812', 'Other', 0.9)]; await scanBy(p, () => pick(p)); await vsettle(p); await p.waitForTimeout(2500);
  const n1 = tw.hits.length; tw.delay = 0;
  await p.evaluate(() => { location.hash = '#history'; }); await p.waitForSelector('[data-act="hist-open"]');
  await p.locator('[data-act="hist-open"]').nth(1).click(); await p.waitForSelector('#resHead'); await vsettle(p); await p.waitForTimeout(300);
  vnote('V4 figure replaced while pending, then reopened from history: requests', { whileScanning: n1, afterReopen: tw.hits.length, all: tw.hits.map(h => vq(h.url)).join(' | '), row: await vrowText(p) });
  ok('V4 reopening the replaced figure from history needs no further request', tw.hits.length === n1 && /^NT\$670/.test(await vrowText(p)), n1 + ' -> ' + tw.hits.length);
  await x.close();
  // 320 px: one spelling unreadable, the other empty
  const z = await vmk({ hasTouch: true, viewport: { width: 320, height: 640 } }); const r = await z.newPage(); watch(r);
  await openScan(r); tw.body = u => vq(u) === 'LEGO sh0106' ? '<html>' : vbody([]);
  fakeItems = [item('sh0106', 'Hawkeye', 0.9)]; await scanBy(r, () => pick(r)); await vsettle(r);
  const f = await r.evaluate(() => { const w = document.querySelector('#results .twrow'), s = w.querySelector('.sm'); return { t: s.textContent, clientH: s.clientHeight, scrollH: s.scrollHeight }; });
  ok('V4 320px: the sentence for "one spelling not read, the other empty" is not cut off', f.scrollH <= f.clientH + 1, JSON.stringify(f));
  await r.locator('#results .twrow').screenshot({ path: path.join(OUT, 'v4-row-part-320' + (process.env.TAG || '') + '.png') });
  await z.close();
  ok('V4 no request left localhost except to the fakes', vblocked.length === 0, vblocked.join(' '));
  }
