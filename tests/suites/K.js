  /* ---------- K. price look-up links ---------- */
  {
  reset();
  const will = item('st003', 'Will Byers', 0.87, { category: 'Stranger Things' });
  const shard = { colors: { '4': 'Red' }, parts: { 'a1': 'Hair', 'b2': 'Head' },
    figs: { st003: { rb: 'fig-006407', name: 'Will Byers', year: 2019, theme: 'Stranger Things', nsets: 1, parts: [['a1', '4', 1, ''], ['b2', '4', 2, '']], sets: [['75810-1', 'The Upside Down', 2019, 1]] },
      st004: { rb: 'fig-000001', name: 'Battle Droid Commander with a Very Long Descriptive Name, Dark Bluish Gray Torso and Printed Legs', year: 2019, theme: 'Stranger Things', nsets: 0, parts: [['a1', '4', 1, '']], sets: [] } } };
  const useCat = () => { cat.mode = 'on'; cat.files = { 'fig/st-0.json': shard }; };
  const x = await mk({ hasTouch: true }); const q = await x.newPage(); watch(q);
  const links = sel => q.evaluate(s => Array.from(document.querySelectorAll(s)).map(a => ({ t: a.textContent.trim(), h: a.getAttribute('href'), tg: a.target, rel: a.rel, hgt: Math.round(a.getBoundingClientRect().height) })), sel);
  const focus = () => q.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + ']' : '') : 'none'; });

  // --- figure, no catalogue
  fakeItems = [item('sw0001a', 'Battle Droid', 0.93)];
  await openScan(q); await scanBy(q, () => pick(q));
  let l = await links('.match .market a');
  ok('K figure: price links in order, Taiwanese shops first, old-style number too', l.map(a => a.t).join('|') === 'BigGo 比價 ↗|BigGo（sw001a） ↗|蝦皮 ↗|露天 ↗|Yahoo 拍賣 ↗|BrickLink 成交價 ↗|BrickEconomy 估值 ↗', l.map(a => a.t).join('|'));
  ok('K figure: link targets', l.length === 7 && l[0].h === 'https://biggo.com.tw/s/LEGO%20sw0001a/' && l[1].h === 'https://biggo.com.tw/s/LEGO%20sw001a/' && l[2].h === 'https://shopee.tw/search?keyword=LEGO%20sw0001a' &&
    l[3].h === 'https://www.ruten.com.tw/find/?q=LEGO%20sw0001a' && l[4].h === 'https://tw.bid.yahoo.com/search/auction/product?p=LEGO%20sw0001a' && l[5].h === 'https://www.bricklink.com/v2/catalog/catalogitem.page?M=sw0001a#T=P' && l[6].h === 'https://www.brickeconomy.com/search?query=sw0001a', l.map(a => a.h).join(' '));
  ok('K price links open in a new tab without a referrer and are 44 px tall', l.every(a => a.tg === '_blank' && /noopener/.test(a.rel) && /noreferrer/.test(a.rel) && a.hgt >= 44), JSON.stringify(l.map(a => [a.rel, a.hgt])));
  const note0 = await q.locator('.market-note').textContent();
  ok('K note explains both kinds of price and the old-style number, no edit hint before adding', /近 6 個月的成交價/.test(note0) && /台灣賣場現在的開價（不是成交價）/.test(note0) && /寫成 sw001a/.test(note0) && !/填單價/.test(note0), note0);
  ok('K the old single price button is gone from the button row', !/查行情/.test(await q.locator('.match .row').textContent()) && /查行情/.test(await q.locator('.market .lbl').textContent()));
  const over = await q.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok('K no sideways overflow at 390', over <= 0, String(over));
  await q.screenshot({ path: path.join(OUT, 'k1-market-390.png'), fullPage: true });
  await q.click('.match [data-act="add"]'); await q.waitForSelector('.match [data-act="edit"]');
  ok('K after adding, the note points at the edit button and warns about the currency', /填單價、新舊與備註/.test(await q.locator('.market-note').textContent()) && /BrickLink 和 BrickEconomy 的幣別可能不一樣/.test(await q.locator('.market-note').textContent()));
  await q.click('.match [data-act="edit"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
  l = await links('#iLinks a');
  ok('K edit window lists the same links under the price field, as 44 px buttons', l.length === 7 && l[2].h === 'https://shopee.tw/search?keyword=LEGO%20sw0001a' && l[6].h === 'https://www.brickeconomy.com/search?query=sw0001a' && /查行情/.test(await q.locator('#iLinks').textContent()) && l.every(a => a.hgt >= 44), JSON.stringify(l.map(a => [a.t, a.hgt])));
  ok('K the price field is no longer described by the link names', (await q.locator('#iPriceHelp').textContent()) === '自己填，用來算收藏的估值；可以留空。' && (await q.locator('#iPrice').getAttribute('aria-describedby')) === 'iPriceHelp');
  // remove from the edit window opened on the result card: focus must land on the add button
  await q.click('#btnItemDelete'); await askClick(q, 0); await q.waitForTimeout(500);
  ok('K removing from the card\'s edit window returns focus to 加入收藏', await focus() === 'BUTTON[add]' && await q.locator('.match [data-act="edit"]').count() === 0, await focus());

  // --- part: BrickLink only
  fakeItems = [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001' }] })];
  await scanBy(q, () => pick(q));
  l = await links('.match .market a');
  ok('K part: only the BrickLink link, note says so', l.length === 1 && l[0].h === 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001#T=P' && !/蝦皮|BrickEconomy/.test(await q.locator('.market-note').textContent()), JSON.stringify(l));
  // --- set: the variant suffix is not part of the shop keyword
  fakeItems = [item('75810-1', 'The Upside Down', 0.9, { type: 'set', category: 'Stranger Things', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1' }] })];
  await scanBy(q, () => pick(q));
  l = await links('.match .market a');
  ok('K set: shop keyword drops the -1, no old-style link, no BrickEconomy link', l.length === 5 && l[4].h.endsWith('?S=75810-1#T=P') && l[0].h === 'https://biggo.com.tw/s/LEGO%2075810/' && l[1].h === 'https://shopee.tw/search?keyword=LEGO%2075810', JSON.stringify(l.map(a => a.h)));
  // --- hostile number: no shop links, nothing injected
  fakeItems = [item('sw 1"><img src=x onerror=window.__k=1>', 'Odd', 0.9, { external_sites: [] })];
  await scanBy(q, () => pick(q));
  l = await links('.match .market a');
  ok('K odd number: BrickLink link is encoded, no shop links, nothing runs', l.length === 1 && /^https:\/\/www\.bricklink\.com\/v2\/catalog\/catalogitem\.page\?M=sw%201%22/.test(l[0].h) && await q.evaluate(() => window.__k === undefined), JSON.stringify(l));

  // --- note above the extra candidates
  fakeItems = []; for (let i = 0; i < 12; i++) fakeItems.push(item('sw1' + String(i).padStart(2, '0'), 'Fig ' + i, 0.9 - i * 0.03)); fakeItems.push(item('sw199', 'Weak', 0.3));
  await scanBy(q, () => pick(q)); await q.click('[data-act="more-toggle"]');
  const noteA = await q.locator('.more .note').textContent();
  fakeItems = [item('sw0001a', 'Battle Droid', 0.93), item('sw0002', 'Boba', 0.4), item('sw0003', 'Other', 0.3)];
  await scanBy(q, () => pick(q)); await q.click('[data-act="more-toggle"]');
  const noteB = await q.locator('.more .note').textContent();
  ok('K extra-candidates note is true in both cases', /排在前 8 名之後的候選/.test(noteA) && !/低於 50%/.test(noteA) && /相似度都低於 50%/.test(noteB), noteA + ' // ' + noteB);
  await x.close();

  // --- with a catalogue: the details are part of the card (no window to open); focus stays put when they arrive late
  // holds the catalogue files of one context back until the test lets them through (so "late" does not depend on timers)
  const gate = async ctx => {
    const g = { shut: false, waiting: [],
      open() { g.shut = false; g.waiting.splice(0).forEach(w => w.go()); },                                                  // everything through, and nothing held from now on
      pass(re) { g.waiting.filter(w => re.test(w.url)).forEach(w => { g.waiting.splice(g.waiting.indexOf(w), 1); w.go(); }); } };      // only the held files whose address matches
    await ctx.route('**/data/fig/**', async route => { if (g.shut) await new Promise(go => g.waiting.push({ url: route.request().url(), go })); return route.fallback(); });
    return g;
  };
  // records every state the details block of the card goes through: 'line' (one-line message), 'failed' (with 再試一次), 'full'
  const record = p => p.evaluate(() => {
    window.__seen = [];
    new MutationObserver(() => {
      const d = document.querySelector('#results .match .detail');
      const s = d ? (d.querySelector('.dkv') ? 'full' : d.querySelector('[data-act="info-retry"]') ? 'failed' : 'line') : document.querySelector('#results .match') ? 'none' : '';
      if (s && window.__seen[window.__seen.length - 1] !== s) window.__seen.push(s);
    }).observe(document.querySelector('#results'), { childList: true, subtree: true });
  });
  const seen = p => p.evaluate(() => window.__seen.join('>'));
  const y = await mk({ hasTouch: true }); const r = await y.newPage(); watch(r);
  const rf = () => r.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + ']' : '') + (a.tagName === 'A' ? ':' + a.textContent.trim() : '') : 'none'; });
  const gy = await gate(y);
  useCat(); gy.shut = true; fakeItems = [will];
  await openScan(r); await record(r); await r.locator('[data-act="pick"]').first().focus();
  const tA = Date.now(); await scanBy(r, () => pick(r)); const waited = Date.now() - tA;
  const f1 = await rf(), line1 = await r.locator('.match .detail').textContent(), lineBtns = await r.locator('.match .detail button, .match .detail a').count();
  ok('K slow catalogue: the card is drawn after about 1.5 s with a one-line "looking up" and nothing to press in it', waited >= 1500 && waited < 8000 && line1 === '查詢年份、套組和零件清單…' && lineBtns === 0, waited + ' ms :: ' + line1);
  gy.open(); await r.waitForSelector('.match .detail .dkv', { timeout: 8000 }).catch(() => {}); const f2 = await rf();
  ok('K focus stays on the results heading when the details arrive', f1 === 'H2#resHead' && f2 === 'H2#resHead' && await seen(r) === 'line>full', f1 + ' -> ' + f2 + ' :: ' + await seen(r));
  const kv = await r.evaluate(() => ({ dt: Array.from(document.querySelectorAll('.match .detail .dkv dt')).map(e => e.textContent).join('|'),
    dd: Array.from(document.querySelectorAll('.match .detail .dkv dd')).map(e => e.firstChild.textContent).join('|'), copy: Array.from(document.querySelectorAll('.match .detail [data-act="copy"]')).map(b => b.dataset.v + ' ' + b.textContent).join('|') }));
  ok('K details read year, theme, sets, then the number with its copy button', kv.dt === '年份|主題|套組|編號' && kv.dd === '2019|Stranger Things|1 個|st003' && kv.copy === 'st003 複製編號 st003', JSON.stringify(kv));
  // the usual case: the catalogue answers in time, so the card is complete the first time it is drawn (nothing is added under the finger afterwards)
  const y1 = await mk({ hasTouch: true }); const r1 = await y1.newPage(); watch(r1);
  useCat(); cat.delay = 300; fakeItems = [will];
  await openScan(r1); await record(r1); await scanBy(r1, () => pick(r1)); await r1.waitForTimeout(400);
  ok('K catalogue in time: the card is complete the first time it is drawn, parts list included', await seen(r1) === 'full' && await r1.locator('.match .detail .plist [data-act="part-have"]').count() === 2, await seen(r1));
  cat.delay = 0; await y1.close();
  // a link keeps focus too, and only the details block is swapped
  const y2 = await mk({ hasTouch: true }); const r2 = await y2.newPage(); watch(r2);
  const g2 = await gate(y2);
  useCat(); g2.shut = true; fakeItems = [will];
  await openScan(r2); await scanBy(r2, () => pick(r2));
  await r2.locator('.market a').nth(1).focus(); await r2.evaluate(() => { window.__h = document.querySelector('.match h2'); window.__m = document.querySelector('.match .market'); });
  g2.open(); await r2.waitForSelector('.match .detail .dkv', { timeout: 8000 }).catch(() => {});
  ok('K a focused price link keeps focus when the details arrive', await r2.evaluate(() => document.activeElement && document.activeElement.textContent.trim()) === '蝦皮 ↗');
  ok('K only the details block is replaced when they arrive, the rest of the card is the same nodes', await r2.evaluate(() => window.__h.isConnected && window.__m.isConnected && window.__h === document.querySelector('.match h2')));
  // failed lookup -> retry
  const y3 = await mk({ hasTouch: true }); const r3 = await y3.newPage(); watch(r3);
  const figHits = () => cat.hits.filter(h => /^fig\//.test(h)).length;
  useCat(); cat.delay = 0; cat.mode = 'fail'; cat.hits = []; fakeItems = [will];
  await openScan(r3); await record(r3); await scanBy(r3, () => pick(r3)); await r3.waitForSelector('.detail [data-act="info-retry"]', { timeout: 8000 }).catch(() => {}); await r3.waitForTimeout(500);
  const failLine = await r3.locator('.match .detail').textContent(), hits1 = figHits();
  ok('K failed look-up: one line with 再試一次, asked once, never drawn as "looking up" first', failLine === '讀不到年份、套組和零件清單，可能是網路不穩。再試一次' && hits1 === 1 && await seen(r3) === 'failed', failLine + ' hits=' + hits1 + ' ' + await seen(r3));
  cat.delay = 300;
  await r3.click('.detail [data-act="info-retry"]', { timeout: 8000 }).catch(() => {}); await r3.waitForFunction(n => window.__seen.length >= n, 3, { timeout: 8000 }).catch(() => {}); await r3.waitForTimeout(100);
  const again = await r3.evaluate(() => { const a = document.activeElement; return (a && a.dataset && a.dataset.act) + '|' + document.querySelector('.match .detail').textContent; });
  ok('K 再試一次 that fails again: asked once more, the line and the button are back and the button has the focus', figHits() === hits1 + 1 && await seen(r3) === 'failed>line>failed' && again === 'info-retry|讀不到年份、套組和零件清單，可能是網路不穩。再試一次', figHits() + ' ' + await seen(r3) + ' ' + again);
  cat.mode = 'on'; const hits2 = figHits();
  await r3.click('.detail [data-act="info-retry"]', { timeout: 8000 }).catch(() => {}); await r3.waitForSelector('.match .detail .dkv', { timeout: 8000 }).catch(() => {}); await r3.waitForTimeout(100);
  const fr = await r3.evaluate(() => { const a = document.activeElement; return (a && a !== document.body ? a.tagName + (a.id ? '#' + a.id : '') : 'body') + (a && a.closest('.detail') ? ' in details' : ''); });
  ok('K 再試一次 that succeeds: asked once more and the details replace the line; focus is not lost to the page', figHits() === hits2 + 1 && await seen(r3) === 'failed>line>failed>line>full' && fr !== 'body', figHits() + ' ' + await seen(r3) + ' ' + fr);
  // the old page handed the focus to the button that replaced 再試一次; lookUpCat() means to hand it to the first heading of the details that replace it now
  ok('K after 再試一次 succeeds, focus is on what replaced the button (the details), not left on the heading above the card', / in details$/.test(fr), fr);
  cat.delay = 0;
  await y2.close(); await y3.close();

  // --- a number the catalogue cannot hold is "not in the catalogue", with no request and no retry
  useCat(); cat.delay = 0; cat.hits = []; fakeItems = [item('sw 0001', 'Spaced', 0.9)];
  await scanBy(r, () => pick(r)); await r.waitForTimeout(300);
  const oddRow = await r.locator('.match .detail').textContent();
  ok('K odd number: the line says it is not in the catalogue, no retry, no file request', /^目錄裡還沒有這一款的年份、套組和零件清單。$/.test(oddRow) && await r.locator('.detail [data-act="info-retry"]').count() === 0 && !cat.hits.some(h => /^fig\//.test(h)), oddRow + ' ' + cat.hits.join());

  // --- details on the card: one price section, long name, nothing to open
  fakeItems = [item('st004', 'Battle Droid Commander with a Very Long Descriptive Name, Dark Bluish Gray Torso and Printed Legs', 0.9)];
  await scanBy(r, () => pick(r)); await r.waitForSelector('.match .detail .dkv', { timeout: 8000 }).catch(() => {});
  const dl = await r.evaluate(() => { const d = document.querySelector('.match .detail'); return { h3: Array.from(d.querySelectorAll('h3')).map(e => e.textContent).join('|'), dt: Array.from(d.querySelectorAll('.dkv dt')).map(e => e.textContent).join('|'),
    market: Array.from(document.querySelectorAll('.match .market a')).map(a => a.textContent.trim()).join('|'), groups: document.querySelectorAll('.match .market').length,
    inside: Array.from(d.querySelectorAll('a')).map(a => a.getAttribute('href')).join(' '), credit: d.lastElementChild.textContent,
    copy: (() => { const b = d.querySelector('[data-act="copy"]').getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); })(),
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth, wide: Array.from(d.querySelectorAll('*')).filter(e => e.getBoundingClientRect().right > d.getBoundingClientRect().right + 1).length,
    shown: (() => { const b = d.querySelector('[data-act="part-have"]'); return !!b && b.getClientRects().length === 1 && !b.closest('dialog, details') && !document.querySelector('dialog[open]'); })(),
    old: document.querySelectorAll('#dlgInfo, .facts, [data-act="info"]').length }; });
  ok('K details: the price links stay one section on the card, none repeated in the details, and the credit says the data has no prices', dl.groups === 1 && dl.market === 'BigGo 比價 ↗|蝦皮 ↗|露天 ↗|Yahoo 拍賣 ↗|BrickLink 成交價 ↗|BrickEconomy 估值 ↗' && !/查行情/.test(dl.h3) &&
    dl.inside === 'https://rebrickable.com/minifigs/fig-000001/' && !/行情請到/.test(dl.credit) && /^年份、套組和零件資料來自 Rebrickable ↗（2026-12-24 的版本），不含價格。$/.test(dl.credit), JSON.stringify(dl));
  ok('K long name, figure in no set: 複製 keeps its shape, nothing sticks out, no empty sets row', (dl.copy === '54x44' || /^5\dx44$/.test(dl.copy)) && dl.over <= 0 && dl.wide === 0 && dl.dt === '年份|主題|編號' && dl.h3 === '零件清單（已有 0／1）', JSON.stringify(dl));
  ok('K the parts list is on the card with nothing to open: counter visible, no window, no leftover of the old row', dl.shown && dl.old === 0, JSON.stringify(dl));
  // storage failure while ticking
  await r.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'mfs.build') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; });
  const yBtn = () => r.evaluate(() => Math.round(document.querySelector('.detail [data-act="part-all"]').getBoundingClientRect().top + window.scrollY));
  const yb0 = await yBtn();
  await r.click('.detail [data-act="part-have"]'); await r.waitForTimeout(200);
  ok('K a tick that could not be stored says so', await r.locator('.detail [role="alert"]').count() === 1 && /沒有存成功/.test(await r.locator('.detail [role="alert"]').textContent()));
  ok('K after the tick the focus is still on the same counter, it shows 1／1, and the buttons below did not move', /BUTTON\[part-have\]/.test(await rf()) && (await r.locator('.detail [data-act="part-have"]').first().textContent()) === '1／1' &&
    (await r.locator('.detail #partsHead').textContent()) === '零件清單（已有 1／1）' && await yBtn() === yb0, await rf() + ' ' + yb0 + '/' + await yBtn());

  // --- a late answer for a replaced result does not touch the new one
  const y4 = await mk({ hasTouch: true }); const r4 = await y4.newPage(); watch(r4);
  const g4 = await gate(y4);
  const plain = (rb, name, year, theme) => ({ rb, name, year, theme, nsets: 0, parts: [], sets: [] });
  useCat(); cat.files['fig/hp-0.json'] = { colors: {}, parts: {}, figs: { hp001: plain('fig-000011', 'Harry', 2001, 'Harry Potter'), hp002: plain('fig-000012', 'Ron', 2002, 'Harry Potter') } };
  cat.files['fig/cty-0.json'] = { colors: {}, parts: {}, figs: { cty001: plain('fig-000021', 'Police', 2005, 'City'), cty002: plain('fig-000022', 'Fire', 2006, 'City') } };
  const card4 = () => r4.evaluate(() => document.querySelector('.match h2').textContent + '|' + (document.querySelector('.match .detail .dkv') ? Array.from(document.querySelectorAll('.match .detail .dkv dd')).map(e => e.firstChild.textContent).join('|') : document.querySelector('.match .detail') ? document.querySelector('.match .detail').textContent : '(no details)'));
  g4.shut = true; fakeItems = [will];
  await openScan(r4); await scanBy(r4, () => pick(r4));
  fakeItems = [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick' })];
  await scanBy(r4, () => pick(r4)); g4.open(); await r4.waitForTimeout(700);
  ok('K a late catalogue answer leaves the newer result alone', await card4() === 'Brick 2 x 4|(no details)', await card4());
  // the newer result is a figure that is still being looked up itself: the old figure's details must not land on its card
  await r4.reload(); g4.shut = true; fakeItems = [will];
  await scanBy(r4, () => pick(r4));
  fakeItems = [item('hp002', 'Ron', 0.9, { category: 'Harry Potter' })];
  await scanBy(r4, () => pick(r4)); const two0 = await card4();
  g4.pass(/st-0\.json/); await r4.waitForTimeout(700); const two1 = await card4();
  g4.open(); await r4.waitForSelector('.match .detail .dkv', { timeout: 8000 }).catch(() => {}); const two2 = await card4();
  ok('K the old figure\'s late details do not land on the newer figure\'s card, which then gets its own', two0 === 'Ron|查詢年份、套組和零件清單…' && two1 === two0 && two2 === 'Ron|2002|Harry Potter|hp002', [two0, two1, two2].join(' :: '));
  // replaced while the first scan is still waiting for its catalogue file (nothing drawn yet): the card that appears is the second one, with its own details
  g4.shut = true; fakeItems = [item('cty001', 'Police', 0.9, { category: 'City' })];
  const n4 = reqs.length; await pick(r4); const t4 = Date.now(); while (reqs.length === n4 && Date.now() - t4 < 8000) await r4.waitForTimeout(40); await r4.waitForTimeout(300);
  const mid = await r4.evaluate(() => document.querySelector('#stage').classList.contains('busy') + '|' + (document.querySelector('.match h2') ? document.querySelector('.match h2').textContent : ''));
  fakeItems = [item('cty002', 'Fire', 0.9, { category: 'City' })];
  await scanBy(r4, () => pick(r4)); const first4 = await card4();
  g4.open(); await r4.waitForSelector('.match .detail .dkv', { timeout: 8000 }).catch(() => {});
  ok('K a scan replaced while it waits for the catalogue never draws its card; the second card gets its own details', mid === 'true|' && first4 === 'Fire|查詢年份、套組和零件清單…' && await card4() === 'Fire|2006|City|cty002', mid + ' :: ' + first4 + ' :: ' + await card4());
  await y4.close(); await y.close();
  }
