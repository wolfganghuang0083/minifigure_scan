  /* ---------- V2. announcements, the switch while a look-up is pending, one spelling that cannot be read, another tab ---------- */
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
  const spy = pg => pg.evaluate(() => { window.__sr = []; const el = document.querySelector('#sr'); new MutationObserver(() => window.__sr.push([Math.round(performance.now()), el.textContent])).observe(el, { childList: true, characterData: true, subtree: true }); });
  const srLog = pg => pg.evaluate(() => { const l = window.__sr; window.__sr = []; return l; });
  const life = log => { const out = []; for (let i = 0; i < log.length; i++) if (log[i][1]) out.push({ msg: log[i][1].slice(0, 14), ms: i + 1 < log.length ? log[i + 1][0] - log[i][0] : -1 }); return out; };
  await spy(p);

  // how long the sentence naming the recognised item stays in the live region before the price replaces it
  for (const d of [0, 300, 900]) {
    tw.delay = d; tw.hits = []; vfig('hp' + (160 + d / 100), 500); await srLog(p);
    await scanBy(p, () => pick(p)); await vsettle(p); await p.waitForTimeout(3200);
    const log = await srLog(p), lt = life(log), found = lt.find(e => /^找到/.test(e.msg)), price = log.filter(e => /^台灣賣場開價/.test(e[1])).length;
    ok('V2 answer after ' + d + ' ms: "找到…最可能是…" stays >= 1.5 s in the live region, then the price is announced once', !!found && (found.ms === -1 || found.ms >= 1500) && price === 1 && /^台灣賣場開價 NT\$500，1 筆在賣$/.test(await p.locator('#sr').textContent()), JSON.stringify(lt));
  }
  // ... the delayed announcement must not come out in the wrong place
  tw.delay = 300; vfig('hp170', 510); await scanBy(p, () => pick(p)); await vsettle(p); await srLog(p);
  await p.evaluate(() => { location.hash = '#stats'; }); await p.waitForTimeout(3200);
  let log = await srLog(p);
  ok('V2 the user left for another view before the price was read out: it is not announced there', log.filter(e => /^台灣賣場開價/.test(e[1])).length === 0, JSON.stringify(life(log)));
  await p.evaluate(() => { location.hash = '#scan'; }); await p.waitForTimeout(400);
  tw.delay = 300; vfig('hp171', 520); await scanBy(p, () => pick(p)); await vsettle(p); await srLog(p);
  fakeItems = [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick' })]; await scanBy(p, () => pick(p)); await p.waitForTimeout(3200);
  log = await srLog(p);
  ok('V2 another scan replaced the result before the price was read out: the old price is not announced', log.filter(e => /^台灣賣場開價/.test(e[1])).length === 0 && /^找到 1 個可能的結果，最可能是 Brick 2 x 4/.test(await p.locator('#sr').textContent()), JSON.stringify(life(log)));
  // from history
  tw.delay = 600; vfig('hp172', 530); await scanBy(p, () => pick(p)); await vsettle(p);
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; }).catch(() => {});
  await p.evaluate(() => { location.hash = '#history'; }); await p.waitForSelector('[data-act="hist-open"]'); await srLog(p);
  await p.locator('[data-act="hist-open"]').first().click(); await p.waitForSelector('#resHead'); await vsettle(p); await p.waitForTimeout(3200);
  log = await srLog(p);
  { const lt = life(log), opened = lt.find(e => /^已開啟紀錄/.test(e.msg));
    ok('V2 a history entry: "已開啟紀錄…" stays >= 1.5 s before the price replaces it', !!opened && (opened.ms === -1 || opened.ms >= 1500), JSON.stringify(lt)); }

  // the switch is turned off while the first of two requests is out
  tw.delay = 2500; tw.hits = []; vfig('sw0820', 700); await scanBy(p, () => pick(p));
  await vsetTw(p, false);
  const atOff = tw.hits.length, rowOff = await p.locator('#results .twrow').count();
  await p.waitForTimeout(6000);
  ok('V2 switched off while a look-up is out: the row goes away and nothing more is sent to BigGo', atOff === 1 && rowOff === 0 && tw.hits.length === 1, 'at switch-off ' + atOff + ', later: ' + tw.hits.map(h => vq(h.url)).join(' | '));
  tw.delay = 0; tw.hits = [];
  await vsetTw(p, true); await vsettle(p); await p.waitForTimeout(300);
  ok('V2 switched back on: both spellings are asked and the price shows', /^NT\$700/.test(await vrowText(p)) && tw.hits.length === 2, await vrowText(p) + ' hits=' + tw.hits.length);
  // a result replaced by another scan: its look-up is finished (so a reopened history entry needs no new request)
  tw.delay = 900; tw.hits = []; vfig('sw0811', 670); await scanBy(p, () => pick(p));
  fakeItems = [item('sw0812', 'Other', 0.9)]; await scanBy(p, () => pick(p)); await vsettle(p); await p.waitForTimeout(2500);
  vnote('V2 a different figure scanned while pending: requests', tw.hits.map(h => vq(h.url)).join(' | '));
  tw.delay = 0;

  // one spelling unreadable, the other empty
  tw.hits = []; tw.body = u => vq(u) === 'LEGO sh0106' ? '<html>' : vbody([]);
  fakeItems = [item('sh0106', 'Hawkeye', 0.9)]; await scanBy(p, () => pick(p)); await vsettle(p);
  const r4 = await vrowText(p), n4 = tw.hits.length, h4 = await p.evaluate(() => { const r = document.querySelector('#results .twrow'), s = r.querySelector('.sm'); return [Math.round(r.getBoundingClientRect().height), s.scrollHeight <= s.clientHeight + 1]; });
  await scanBy(p, () => pick(p)); await vsettle(p); await p.waitForTimeout(400);
  ok('V2 one spelling unreadable, the other empty: the row does not claim nothing was found, and the next scan asks again', !/沒找到標題有/.test(r4) && /到 BigGo 找/.test(r4) && n4 === 2 && tw.hits.length === 4 && h4[0] === 76 && h4[1], r4 + ' :: requests ' + n4 + ' -> ' + tw.hits.length + ' ' + JSON.stringify(h4));
  // one spelling unreadable, the other has a price: shown, and asked again at the next scan
  tw.hits = []; tw.body = u => vq(u) === 'LEGO sh0107' ? '<html>' : vbody([vrow({ price: 250, title: 'LEGO sh107 Hawkeye' })]);
  fakeItems = [item('sh0107', 'Hawkeye', 0.9)]; await scanBy(p, () => pick(p)); await vsettle(p);
  const r5 = await vrowText(p), n5 = tw.hits.length;
  tw.body = u => vbody([vrow({ price: vq(u) === 'LEGO sh0107' ? 300 : 250, title: 'LEGO ' + vq(u).slice(5) + ' Hawkeye' })]);
  await p.locator('.twrow [data-act="tw-open"]').focus();
  await scanBy(p, () => pick(p)); await p.waitForFunction(() => /NT\$250～300/.test((document.querySelector('#results .twrow') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {});
  ok('V2 one spelling unreadable, the other has a price: shown at once, completed by the next scan', /^NT\$250/.test(r5) && n5 === 2 && /^NT\$250～300/.test(await vrowText(p)) && tw.hits.length === 4, r5 + ' -> ' + await vrowText(p) + ' hits=' + tw.hits.length);
  // a complete answer is still reused
  const n6 = tw.hits.length; await scanBy(p, () => pick(p)); await p.waitForTimeout(400);
  ok('V2 a complete answer is reused by the next scan', tw.hits.length === n6 && /^NT\$250～300/.test(await vrowText(p)), tw.hits.length + '/' + n6);

  // wording when nothing whole is on sale
  tw.hits = []; tw.body = u => vbody([vrow({ price: 899, title: 'LEGO 75192 專用 壓克力展示盒' }), vrow({ price: 1200, title: 'LEGO 75192 燈組 LED' })]);
  fakeItems = [vset('75192-1', 'Millennium Falcon')]; await scanBy(p, () => pick(p)); await vsettle(p);
  const w1 = await vrowText(p);
  await p.click('.twrow [data-act="tw-open"]'); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(450);
  const w1d = await p.evaluate(() => ({ why: Array.from(document.querySelectorAll('#twBody .why')).map(e => e.textContent).join(','), txt: document.querySelector('#twBody').textContent, range: document.querySelectorAll('#twBody .meta .tag').length }));
  ok('V2 a set with only accessories: the row does not call them 零件或合售', !/零件或合售/.test(w1) && /^沒找到確定是完整一盒又還在賣的。另有 2 筆/.test(w1), w1 + ' // window labels: ' + w1d.why);
  ok('V2 ... and its window does not mention a price range that is not shown', w1d.range === 1 && !/上面的價格範圍/.test(w1d.txt), 'tags ' + w1d.range + ' ' + (/上面的價格範圍/.test(w1d.txt) ? 'says 沒有算進上面的價格範圍' : ''));
  await p.keyboard.press('Escape'); await p.waitForTimeout(450);
  tw.body = u => vq(u) === 'LEGO sw0002' ? vbody([vrow({ price: 1500, title: 'LEGO sw0002 Boba', is_offline: true }), vrow({ price: 555, title: 'LEGO sw0002', is_offline: true })]) : vbody([vrow({ price: 100, title: 'LEGO sw002 鑰匙圈' })]);
  fakeItems = [item('sw0002', 'Boba Fett', 0.9)]; await scanBy(p, () => pick(p)); await vsettle(p);
  const w2 = await vrowText(p);
  ok('V2 doubtful and delisted together: each group has its own count', /另有 1 筆[^、]+、2 筆已下架。/.test(w2), w2);
  tw.body = u => vbody([vrow({ price: 500, title: 'LEGO 樂高 75192 千年鷹 全新' }), vrow({ price: 99, title: 'LEGO 75192 燈組 LED' })]);
  fakeItems = [vset('75192-1', 'Millennium Falcon')]; await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; }); await scanBy(p, () => pick(p)); await vsettle(p);
  await p.click('.twrow [data-act="tw-open"]'); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(450);
  ok('V2 with a range shown the window still says the doubtful ones are outside it', /沒有算進上面的價格範圍/.test(await p.locator('#twBody').textContent()));
  await p.keyboard.press('Escape'); await p.waitForTimeout(450);
  await x.close();

  // another tab
  tw.mode = 'ok'; tw.delay = 0; tw.hits = [];
  const y = await vmk({ hasTouch: true }); const a = await y.newPage(); watch(a);
  await openScan(a); await vsetTw(a, false);
  vfig('sw0830', 740); await scanBy(a, () => pick(a)); await a.waitForTimeout(300);
  const before = { row: await a.locator('#results .twrow').count(), hits: tw.hits.length };
  const b = await y.newPage(); watch(b); await openScan(b); await vsetTw(b, true);
  await a.bringToFront(); await a.waitForTimeout(2500);
  const after = { row: await vrowText(a), hits: tw.hits.length };
  ok('V2 another tab switches the prices on: this tab asks and shows the price instead of sitting on 查台灣賣場的開價…', before.row === 0 && before.hits === 0 && /^NT\$740/.test(after.row) && after.hits === 2, JSON.stringify({ before, after }));
  // a failure on screen is not asked again by every change in the other tab
  tw.mode = 'fail'; tw.hits = []; vfig('sw0833', 760); await scanBy(a, () => pick(a)); await vsettle(a);
  const f1 = tw.hits.length;
  await b.evaluate(() => { localStorage.setItem('mfs.build', JSON.stringify({ sw0001: { 'a|1': 3 } })); }); await a.waitForTimeout(600);
  ok('V2 a failure on screen: a change in another tab does not ask BigGo again', f1 === 2 && tw.hits.length === 2 && /^讀不到/.test(await vrowText(a)), f1 + ' -> ' + tw.hits.length + ' ' + await vrowText(a));
  tw.mode = 'ok';
  // 看開價 keeps focus through a change from the other tab
  vfig('sw0831', 750); await scanBy(a, () => pick(a)); await vsettle(a);
  await a.locator('.twrow [data-act="tw-open"]').focus(); const hk = tw.hits.length;
  await b.evaluate(() => { localStorage.setItem('mfs.build', JSON.stringify({ sw0001: { 'a|1': 1 } })); }); await a.waitForTimeout(500);
  ok('V2 another tab writes data while 看開價 has focus: focus stays, nothing is asked', (await vfocus(a)) === 'BUTTON[tw-open]' && tw.hits.length === hk, await vfocus(a) + ' ' + tw.hits.length + '/' + hk);
  // the same with the focus on a price link
  tw.body = u => vbody([]); fakeItems = [item('sw0832', 'None', 0.9)]; await scanBy(a, () => pick(a)); await vsettle(a);
  await a.locator('.match .market a').first().focus(); const fa = await vfocus(a);
  await b.evaluate(() => { localStorage.setItem('mfs.build', JSON.stringify({ sw0001: { 'a|1': 2 } })); }); await a.waitForTimeout(500);
  const fb = await vfocus(a);
  ok('V2 redraw while the "BigGo 比價" look-up link has focus: focus stays on that link', fa === fb && /BigGo 比價/.test(fa), fa + ' -> ' + fb);
  await a.locator('.twrow a').focus(); const fc = await vfocus(a);
  await b.evaluate(() => { localStorage.setItem('mfs.build', JSON.stringify({ sw0001: { 'a|1': 4 } })); }); await a.waitForTimeout(500);
  ok('V2 redraw while the row\'s "到 BigGo 找" link has focus: focus stays on that link', fc === await vfocus(a) && /到 BigGo 找/.test(fc), fc + ' -> ' + await vfocus(a));
  await y.close();
  ok('V2 no request left localhost except to the fakes', vblocked.length === 0, vblocked.join(' '));
  }
