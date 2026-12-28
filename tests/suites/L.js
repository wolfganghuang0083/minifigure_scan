  /* ---------- L. the BigGo link, old-style numbers, BrickEconomy, the links in the edit window ---------- */
  {
  reset();
  const will = item('st003', 'Will Byers', 0.87, { category: 'Stranger Things' });
  const shard = { colors: { '4': 'Red' }, parts: { 'a1': 'Hair', 'b2': 'Head' },
    figs: { st003: { rb: 'fig-006407', name: 'Will Byers', year: 2019, theme: 'Stranger Things', nsets: 1, parts: [['a1', '4', 1, ''], ['b2', '4', 2, '']], sets: [['75810-1', 'The Upside Down', 2019, 1]] } } };
  const useCat = () => { cat.mode = 'on'; cat.files = { 'fig/st-0.json': shard }; };
  const x = await mk({ hasTouch: true }); const q = await x.newPage(); watch(q);
  const outside = [];
  q.on('request', r => { const u = r.url(); if (/biggo|shopee|ruten|yahoo|bricklink\.com\/v2/i.test(u)) outside.push(u); });
  const links = sel => q.evaluate(s => Array.from(document.querySelectorAll(s)).map(a => ({ t: a.textContent.trim(), h: a.getAttribute('href'), hgt: Math.round(a.getBoundingClientRect().height), rects: a.getClientRects().length, vis: getComputedStyle(a).visibility })), sel);

  // --- old-style numbers
  await openScan(q);
  const alt = await q.evaluate(() => ['sw0585', 'sw0001a', 'njo0001', 'cty0001', 'sh0105', 'SW0585', 'st003', 'sw1039', 'hp100', 'col001', '75810', 'sw00585', 'a0123', 'toolong0123', 'sw0585<b>', ''].map(n => oldNo(n)).join('|'));
  ok('L old-style number only for a 4-digit number with a leading zero', alt === 'sw585|sw001a|njo001|cty001|sh105|SW585||||||||||', alt);
  const ml = await q.evaluate(() => ({
    fig: marketLinks({ type: 'fig', id: 'sw0585', url: '' }).map(x => x.label + ' ' + x.url),
    plain: marketLinks({ type: 'fig', id: 'st003', url: '' }).map(x => x.label),
    set: marketLinks({ type: 'set', id: '10276-1', url: '' }).map(x => x.label + ' ' + x.url),
    part: marketLinks({ type: 'part', id: '3001', url: '' }).map(x => x.label),
    other: marketLinks({ type: 'other', id: 'sw0585', url: '' }).map(x => x.label),
    bad: marketLinks({ type: 'fig', id: 'sw0585"><i>', url: '' }).map(x => x.label),
    rb: marketLinks({ type: 'fig', id: 'fig-012345', url: '' }).map(x => x.label) }));
  ok('L figure with an old-style number gets a second BigGo search', ml.fig[0] === 'BigGo 比價 https://biggo.com.tw/s/LEGO%20sw0585/' && ml.fig[1] === 'BigGo（sw585） https://biggo.com.tw/s/LEGO%20sw585/' && ml.fig.length === 7 && ml.fig[6] === 'BrickEconomy 估值 https://www.brickeconomy.com/search?query=sw0585', JSON.stringify(ml.fig));
  ok('L figure without one, set, part and other get the right lists', ml.plain.join('|') === 'BigGo 比價|蝦皮|露天|Yahoo 拍賣|BrickLink 成交價|BrickEconomy 估值' && ml.set[0] === 'BigGo 比價 https://biggo.com.tw/s/LEGO%2010276/' && ml.set.length === 5 &&
    ml.part.join('|') === 'BrickLink 成交價' && ml.other.length === 0 && ml.bad.join('|') === 'BrickLink 成交價' && ml.rb.join('|') === 'BigGo 比價|蝦皮|露天|Yahoo 拍賣|BrickLink 成交價', JSON.stringify(ml));

  // --- result card at four widths: buttons are whole, nothing overflows, the row is a named group
  fakeItems = [item('sw0585', 'Clone Trooper', 0.93)];
  for (const w of [320, 360, 390, 430]) {
    await q.setViewportSize({ width: w, height: 844 }); await openScan(q); await scanBy(q, () => pick(q));
    const l = await links('.match .market a');
    const over = await q.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok('L card at ' + w + ': seven whole 44 px buttons, no sideways overflow', l.length === 7 && l.every(a => a.hgt >= 44 && a.rects === 1) && over <= 0, JSON.stringify(l.map(a => [a.t, a.hgt, a.rects])) + ' over=' + over);
    if (w === 320 || w === 390) await q.screenshot({ path: path.join(OUT, 'l1-market-' + w + '.png'), fullPage: true });
  }
  await q.setViewportSize({ width: 390, height: 844 });
  const grp = await q.evaluate(() => { const m = document.querySelector('.match .market'); const id = m.getAttribute('aria-labelledby'); return m.getAttribute('role') + '|' + (id && document.getElementById(id) ? document.getElementById(id).textContent : ''); });
  ok('L the price links are a group named 查行情', grp === 'group|查行情', grp);
  const note = await q.locator('.market-note').textContent();
  ok('L note: Taiwanese asking prices first, then the old-style number, then BrickLink, then what BrickEconomy\'s figure is', /^BigGo 一次比蝦皮、露天、Yahoo 等台灣賣場現在的開價（不是成交價）；有些賣家把編號寫成 sw585，兩種都查才齊；BrickLink 是全球近 6 個月的成交價，分全新和二手；BrickEconomy 是它自己推估的全新品價格，不是成交價。$/.test(note), note);

  // --- edit window: links hide while the number differs from the saved one, manual entry has none
  await q.click('.match [data-act="add"]'); await q.waitForSelector('.match [data-act="edit"]');
  await q.click('.match [data-act="edit"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
  let l = await links('#iLinks a');
  const y0 = await q.evaluate(() => Math.round(document.querySelector('#iNote').getBoundingClientRect().top + document.querySelector('#dlgItem').scrollTop));
  ok('L edit window: seven whole 44 px buttons', l.length === 7 && l.every(a => a.hgt >= 44 && a.rects === 1 && a.vis === 'visible'), JSON.stringify(l.map(a => [a.t, a.hgt, a.rects, a.vis])));
  await q.fill('#iId', 'sw9999'); l = await links('#iLinks a');
  const y1 = await q.evaluate(() => Math.round(document.querySelector('#iNote').getBoundingClientRect().top + document.querySelector('#dlgItem').scrollTop));
  ok('L edit window: links hide, keeping their space, while the number is being changed', l.every(a => a.vis === 'hidden') && y1 === y0, JSON.stringify(l.map(a => a.vis)) + ' ' + y0 + '/' + y1);
  await q.fill('#iId', 'sw0585'); l = await links('#iLinks a');
  ok('L edit window: links come back when the number is restored', l.every(a => a.vis === 'visible'));
  await q.selectOption('#iType', 'set'); l = await links('#iLinks a');
  ok('L edit window: links hide when the type is changed', l.every(a => a.vis === 'hidden'));
  await q.locator('#dlgItem [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);
  await q.click('.match [data-act="edit"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
  l = await links('#iLinks a');
  ok('L edit window: reopening after a cancel shows the links again', l.length === 7 && l.every(a => a.vis === 'visible'));
  await q.locator('#dlgItem [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);
  await q.evaluate(() => { location.hash = '#collection'; }); await q.waitForSelector('[data-act="manual"]');
  await q.click('[data-act="manual"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
  ok('L manual entry has no price links and no empty gap', await q.evaluate(() => { const e = document.querySelector('#iLinks'); return e.hidden && e.getBoundingClientRect().height === 0 && e.children.length === 0; }));
  await q.locator('#dlgItem [data-act="close-dlg"]').first().click(); await q.waitForTimeout(400);
  await x.close();

  // --- a rescan after a failed catalogue lookup says "looking up", not "failed" (M-2)
  // the catalogue file is held back by the test, so the rescanned card is drawn (after its 1.5 s wait) while the lookup is still out
  const y = await mk({ hasTouch: true }); const r = await y.newPage(); watch(r);
  const hold = { shut: false, waiting: [], open() { hold.shut = false; hold.waiting.splice(0).forEach(f => f()); } };
  await y.route('**/data/fig/**', async route => { if (hold.shut) await new Promise(res => hold.waiting.push(res)); return route.fallback(); });
  const figHits = () => cat.hits.filter(h => /^fig\//.test(h)).length;
  useCat(); cat.mode = 'fail'; cat.hits = []; fakeItems = [will];
  await openScan(r); await scanBy(r, () => pick(r)); await r.waitForSelector('.match .detail [data-act="info-retry"]');
  const failed = await r.locator('.match .detail').textContent(), hitsFail = figHits();
  cat.mode = 'on'; hold.shut = true;
  await scanBy(r, () => r.fastClick('input[name="mode"][value="fig"]', { force: true }));
  const row = await r.locator('.match .detail').textContent();
  ok('L rescan after a failed lookup shows the lookup in progress', /^讀不到年份、套組和零件清單/.test(failed) && row === '查詢年份、套組和零件清單…' && await r.locator('.match .detail [data-act="info-retry"]').count() === 0, failed + ' -> ' + row);
  hold.open(); await r.waitForSelector('.match .detail .dkv', { timeout: 8000 }).catch(() => {});
  ok('L the rescan asked for the catalogue file once more by itself and the details then fill in', figHits() === hitsFail + 1 && hitsFail === 1 && await r.evaluate(() => { const h = document.querySelector('.match .detail #partsHead'); return !!h && h.textContent === '零件清單（已有 0／3）'; }) && await r.locator('.match .detail [data-act="info-retry"]').count() === 0, hitsFail + ' -> ' + figHits());
  await y.close();

  // --- double tap on 更多相近的項目 leaves the list open (M-3)
  const z = await mk({ hasTouch: true }); const t = await z.newPage(); watch(t);
  reset(); fakeItems = []; for (let i = 0; i < 12; i++) fakeItems.push(item('sw1' + String(i).padStart(2, '0'), 'Fig ' + i, 0.9 - i * 0.03));
  await openScan(t); await scanBy(t, () => pick(t)); await t.waitForTimeout(500);
  const tg = t.locator('[data-act="more-toggle"]'); await tg.scrollIntoViewIfNeeded();
  const bb = await tg.boundingBox();
  await t.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await t.waitForTimeout(60);
  const bb2 = await t.locator('[data-act="more-toggle"]').boundingBox();
  await t.touchscreen.tap(bb2.x + bb2.width / 2, bb2.y + bb2.height / 2); await t.waitForTimeout(300);
  ok('L a double tap on 更多相近的項目 leaves it open', await t.locator('[data-act="more-toggle"]').getAttribute('aria-expanded') === 'true');
  await z.close();

  // --- a set that BrickLink files under another number (8804-10 is col04-10 there; 1,357 sets in the real files are like this, and 955 figures link to one):
  //     the card is shown under BrickLink's number, and it must be the complete card whichever way one gets to it
  cat.mode = 'on'; cat.delay = 0; cat.meta = { figs: 1, files: 1, sets: 4, set_files: 3, source: 'Rebrickable', updated: '2026-12-26' };
  const motor = { bl: '6-1', rb: '06-1', name: 'Motor Wires', year: 1980, theme: 'Service Packs / Technic', np: 6, figs: [] };
  const sailor = { bl: 'col04-10', name: 'Sailor', year: 2011, theme: 'Collectible Minifigures / Series 4 Minifigures', np: 6, figs: [['col058', 'Sailor', 1, '']] };
  cat.files = {
    'fig/col-0.json': { colors: {}, parts: {}, figs: { col058: { rb: 'fig-000915', name: 'Sailor', year: 2011, theme: 'Collectible Minifigures / Series 4 Minifigures', nsets: 1, parts: [], sets: [['8804-10', 'Sailor', 2011, 1]] } } },
    'set/n-35.json': { sets: { '8804-10': sailor } }, 'set/a-col.json': { sets: { 'col04-10': sailor } },
    // as the build writes them: BrickLink calls 02-1 "2-1", but 2-1 is another set in the catalogue, so 02-1 keeps its own number and carries no "bl";
    // 06-1 is "6-1" on BrickLink and nothing else claims that number, so the same entry sits under both keys
    'set/n-0.json': { sets: { '02-1': { name: 'Extra Large Tires & Hubs', year: 1982, theme: 'Service Packs', np: 4, figs: [] }, '2-1': { name: 'Velveeta Set No. 2', year: 1967, theme: 'Samsonite', np: 0, figs: [] },
      '06-1': motor, '6-1': motor } } };
  const card = async pg => { await pg.waitForSelector('.match.typed .tag.id'); await pg.waitForSelector('.match .detail .dkv', { timeout: 4000 }).catch(() => {});
    return pg.evaluate(() => ({ hash: location.hash, name: document.querySelector('.match h2').textContent, id: document.querySelector('.match .tag.id').textContent,
      kv: Array.from(document.querySelectorAll('.match .detail .dkv dd')).map(e => e.firstChild.textContent).join('|'), figs: Array.from(document.querySelectorAll('.match .detail .flist .mono')).map(e => e.textContent).join(), line: document.querySelector('.match .detail .dmsg') ? document.querySelector('.match .detail').textContent : '' })); };
  const typeIn = async (pg, q) => { await pg.fill('#findQ', q); await pg.press('#findQ', 'Enter'); };
  const v = await mk({ hasTouch: true });
  const fa = await v.newPage(); watch(fa); await openScan(fa); await typeIn(fa, '8804-10');
  const ca = await card(fa);
  ok('L a set typed by its Rebrickable number (8804-10) is shown under BrickLink\'s number with its details, not an endless "looking up"', ca.name === 'Sailor' && ca.id === 'col04-10' && ca.hash === '#find=col04-10' && ca.kv === '2011|Collectible Minifigures / Series 4 Minifigures|6|1 款|col04-10' && ca.figs === 'col058', JSON.stringify(ca));
  const fb = await v.newPage(); watch(fb); await fb.goto(URL0 + '#find=col058'); await fb.waitForSelector('.match .detail .slist a.sl');
  const href = await fb.locator('.match .detail .slist a.sl').getAttribute('href');
  await fb.locator('.match .detail .slist a.sl').click(); await fb.waitForFunction(() => { const t = document.querySelectorAll('.match .meta .tag'); return t.length > 1 && t[1].textContent === '套組'; });
  const cb = await card(fb);
  ok('L the set link in a figure\'s list (col058 → 8804-10) opens the set with its details', href === '#find=8804-10' && cb.name === 'Sailor' && cb.id === 'col04-10' && cb.kv === '2011|Collectible Minifigures / Series 4 Minifigures|6|1 款|col04-10' && cb.figs === 'col058', href + ' ' + JSON.stringify(cb));
  const fc = await v.newPage(); watch(fc); await fc.goto(URL0 + '#find=col04-10');
  const cc = await card(fc);
  ok('L the same set by BrickLink\'s own number (col04-10) is complete', cc.name === 'Sailor' && cc.id === 'col04-10' && cc.hash === '#find=col04-10' && cc.figs === 'col058' && cc.line === '', JSON.stringify(cc));
  // the address a look-up is rewritten to must find the same set again (bookmark, reload, a link sent to someone)
  const fd = await v.newPage(); watch(fd); await openScan(fd); await typeIn(fd, '02-1');
  const cd1 = await card(fd); await fd.reload(); const cd2 = await card(fd);
  ok('L the address a look-up leaves in the bar finds the same set after a reload (02-1 keeps its own number: BrickLink\'s 2-1 is another set in the catalogue)', cd1.name === 'Extra Large Tires & Hubs' && cd1.hash === '#find=02-1' && cd2.name === cd1.name && cd2.hash === cd1.hash, JSON.stringify([cd1.hash, cd1.name, cd2.hash, cd2.name]));
  await typeIn(fd, '2-1'); await fd.waitForFunction(() => (document.querySelector('.match h2') || {}).textContent === 'Velveeta Set No. 2');
  const cd3 = await card(fd);
  ok('L … and BrickLink\'s 2-1 is still the other set', cd3.name === 'Velveeta Set No. 2' && cd3.hash === '#find=2-1' && cd3.id === '2-1', JSON.stringify([cd3.hash, cd3.name, cd3.id]));
  await typeIn(fd, '06-1'); await fd.waitForFunction(() => (document.querySelector('.match h2') || {}).textContent === 'Motor Wires');
  const cd4 = await card(fd); await fd.reload(); const cd5 = await card(fd);
  ok('L a set under two numbers (06-1 is 6-1 on BrickLink): the address becomes BrickLink\'s number and a reload finds the same set, with Rebrickable\'s number in its own row',
    cd4.name === 'Motor Wires' && cd4.id === '6-1' && cd4.hash === '#find=6-1' && cd5.name === cd4.name && cd5.hash === cd4.hash && cd5.kv === '1980|Service Packs / Technic|6|6-1|06-1', JSON.stringify([cd4, cd5]));
  await v.close();
  cat.mode = 'off'; cat.files = {};

  // --- the only outside service the page contacts by itself for prices is the BigGo search, in the one allowed form
  ok('L price requests go to the BigGo search only, as plain GETs with m=cp', tw.hits.length > 0 && tw.hits.every(h => h.method === 'GET' && /^https:\/\/api\.biggo\.com\/api\/v1\/spa\/search\/LEGO%20[a-z0-9]+\/product\?m=cp$/.test(h.url)) && outside.every(u => /^https:\/\/api\.biggo\.com\//.test(u)), JSON.stringify(tw.hits.map(h => h.url).concat(outside)).slice(0, 400));
  }
