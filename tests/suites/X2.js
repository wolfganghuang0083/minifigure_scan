  /* ---------- X2. partial answers, switching off and on, the delayed announcement, set rules, rows without a number ---------- */
  {
  reset();
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'o' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0585 Clone Trooper', affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + seq + '&rs=1.abc',
    image: 'https://cf.shopee.tw/file/' + seq, currency: 'TWD', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'seller' + seq } }, o); };
  const body = list => ({ result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list });
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const asked = () => tw.hits.map(h => qOf(h.url).replace('LEGO ', '')).join(' | ');
  const rowText = p => p.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 30000 }).catch(() => {}); };
  const pend = p => p.evaluate(() => Object.keys(twPending).length);
  const winText = async p => { await p.locator('.twrow [data-act="tw-open"]').click(); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(450); const t = await p.locator('#twBody').textContent(); await p.locator('#dlgTw .dlg-foot [data-act="close-dlg"]').click(); await p.waitForFunction(() => !document.querySelector('#dlgTw').open); await p.waitForTimeout(400); return t; };
  const otherTab = (pg, patch) => pg.evaluate(o => { const s = JSON.parse(localStorage.getItem('mfs.settings') || '{}'); Object.assign(s, o); localStorage.setItem('mfs.settings', JSON.stringify(s)); }, patch);
  const srWatch = p => p.evaluate(() => { window.__sr = []; new MutationObserver(() => { window.__sr.push([Math.round(performance.now()), document.querySelector('#sr').textContent]); }).observe(document.querySelector('#sr'), { childList: true, characterData: true, subtree: true }); });
  const srLog = p => p.evaluate(() => window.__sr.slice());
  const vset = (id, name) => item(id, name, 0.9, { type: 'set', category: 'Technic', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=' + id }] });

  const x = await mk({ hasTouch: true }); const p = await x.newPage(); watch(p); const b = await x.newPage(); watch(b);
  await openScan(p); await openScan(b); await p.bringToFront();

  // --- I1: one spelling unreadable (partial answer); scans while the re-check is pending; then both readable
  let second = 'bad';
  tw.body = u => /sw585$/.test(qOf(u)) ? (second === 'bad' ? '<html>no</html>' : body([row({ price: 300, title: 'LEGO sw585 Clone 二手' })])) : body([row({ price: 250, title: 'LEGO sw0585 Clone' })]);
  fakeItems = [item('sw0585', 'Clone Trooper', 0.9)];
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(200);
  const i1a = await rowText(p), i1aHits = tw.hits.length, i1aWin = await winText(p);
  ok('X2 I1 partial answer: shown at once with its note, two requests', /^NT\$250/.test(i1a) && i1aHits === 2 && /有一種編號寫法這次沒查到，結果可能不全/.test(i1aWin), i1a + ' :: ' + asked());
  tw.delay = 2500;
  await scanBy(p, () => pick(p)); await p.waitForTimeout(150);
  const i1bRow = await rowText(p), i1bPend = await pend(p);
  await scanBy(p, () => pick(p)); await p.waitForTimeout(150);
  const i1cPend = await pend(p), i1cHitsDuring = tw.hits.length;
  await p.waitForTimeout(6500); await settle(p);
  const i1c = await rowText(p), i1cHits = tw.hits.length;
  ok('X2 I1 a new scan re-checks a partial answer; while that is pending the old price stays on the card (no "looking up" row)', /^NT\$250/.test(i1bRow) && i1bPend === 1, i1bRow + ' pending=' + i1bPend);
  ok('X2 I1 a third scan while the re-check is pending joins it: four requests in all, nothing left pending', i1cHits === 4 && i1cPend === 1 && await pend(p) === 0 && /^NT\$250/.test(i1c), 'during=' + i1cHitsDuring + ' after=' + i1cHits + ' :: ' + asked() + ' :: ' + i1c);
  tw.delay = 0; second = 'ok';
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(200);
  const i1d = await rowText(p), i1dHits = tw.hits.length, i1dWin = await winText(p);
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(300);
  ok('X2 I1 once both spellings answer the result is complete (no note) and the next scan asks nothing', /^NT\$250～300/.test(i1d) && i1dHits === 6 && !/有一種編號寫法/.test(i1dWin) && tw.hits.length === 6, i1d + ' :: ' + i1dHits + ' -> ' + tw.hits.length);

  // --- I2: partial answer, then the re-check fails completely: the old answer stays, nothing is stuck
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; second = 'bad';
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(200);
  tw.mode = 'fail';
  await scanBy(p, () => pick(p)); await p.waitForTimeout(1200); await settle(p);
  const i2 = await rowText(p), i2Hits = tw.hits.length, i2Pend = await pend(p);
  const i2Win = await winText(p);
  ok('X2 I2 re-check of a partial answer fails: the earlier price stays with its note and time, two more requests, nothing pending', /^NT\$250/.test(i2) && i2Hits === 4 && i2Pend === 0 && /有一種編號寫法這次沒查到/.test(i2Win) && /今天 \d\d:\d\d 查詢/.test(i2Win), i2 + ' :: ' + i2Hits + ' pending=' + i2Pend);
  tw.mode = 'ok';

  // --- I3: partial answer and the history: every reopen re-checks once (two requests), never more
  tw.hits = [];
  await p.evaluate(() => { location.hash = '#history'; }); await p.waitForSelector('#histBody [data-act="hist-open"]'); await p.waitForTimeout(600);
  await p.locator('#histBody [data-act="hist-open"]').first().click(); await p.waitForSelector('#resHead'); await p.waitForTimeout(900); await settle(p);
  const i3a = tw.hits.length, i3aRow = await rowText(p);
  await p.reload(); await p.waitForTimeout(400);
  await p.evaluate(() => { location.hash = '#history'; }); await p.waitForSelector('#histBody [data-act="hist-open"]'); await p.waitForTimeout(600);
  await p.locator('#histBody [data-act="hist-open"]').first().click(); await p.waitForSelector('#resHead'); await p.waitForTimeout(900); await settle(p);
  const i3b = tw.hits.length, i3bRow = await rowText(p);
  await p.waitForTimeout(2500);
  ok('X2 I3 reopening a record with a partial answer asks twice each time and then stops', i3a === 2 && i3b === 4 && tw.hits.length === 4 && /^NT\$250/.test(i3aRow) && /^NT\$250/.test(i3bRow) && await pend(p) === 0, i3a + ',' + i3b + ',' + tw.hits.length + ' :: ' + i3bRow);

  // --- I4: the switch goes off (other tab) while the price announcement is waiting its 2.5 s
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  second = 'ok'; tw.hits = []; await srWatch(p);
  await scanBy(p, () => pick(p)); await settle(p);
  await p.waitForTimeout(500);
  await otherTab(b, { tw: false });
  await p.waitForTimeout(3500);
  const i4 = await srLog(p), i4Row = await rowText(p);
  ok('X2 I4 switched off during the wait: the price is not announced, the row is gone', !i4.some(e => /台灣賣場開價/.test(e[1])) && i4.some(e => /^找到/.test(e[1])) && i4Row === '(none)', JSON.stringify(i4.map(e => e[1].slice(0, 12))) + ' :: ' + i4Row);
  await otherTab(b, { tw: true }); await p.waitForTimeout(800);
  const i4b = await rowText(p);
  ok('X2 I4 switched on again from the other tab: the complete answer is reused (no request), the row is back', /^NT\$250～300/.test(i4b) && tw.hits.length === 2 && await pend(p) === 0, i4b + ' :: ' + tw.hits.length);

  // --- I5: the same photo is scanned again inside the 2.5 s wait: does the price announcement respect the NEW result sentence?
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; await p.evaluate(() => { window.__sr.length = 0; });
  await p.evaluate(() => { document.querySelector('input[name="mode"][value="auto"]').click(); }); await p.waitForTimeout(500);
  await scanBy(p, () => pick(p)); await settle(p);
  await p.waitForTimeout(1300);
  const nReq = reqs.length;
  await p.evaluate(() => { document.querySelector('input[name="mode"][value="fig"]').click(); });      // re-scans the photo on screen 300 ms later
  { const t0 = Date.now(); while (reqs.length === nReq && Date.now() - t0 < 4000) await p.waitForTimeout(20); }
  await idle(p); await p.waitForTimeout(4200);
  const i5 = await srLog(p);
  const found = i5.filter(e => /^找到/.test(e[1])), lastFound = found[found.length - 1], after = lastFound ? i5.find(e => e[0] > lastFound[0]) : null;
  const stayed = lastFound ? (after ? after[0] - lastFound[0] : 99999) : -1;
  console.log('INFO X2 I5 live region: ' + JSON.stringify(i5.map(e => [e[0] - i5[0][0], e[1].slice(0, 14)])));
  ok('X2 I5 rescan inside the wait: the second "找到…" sentence stays at least 2 s before the price replaces it', found.length === 2 && stayed >= 2000, 'result sentences ' + found.length + ', the last one stayed ' + stayed + ' ms');
  ok('X2 I5 the price is announced exactly once after the rescan', i5.filter(e => /台灣賣場開價/.test(e[1])).length === 1, String(i5.filter(e => /台灣賣場開價/.test(e[1])).length));
  await p.evaluate(() => { document.querySelector('input[name="mode"][value="auto"]').click(); }); await p.waitForTimeout(900); await idle(p); await p.waitForTimeout(3000);

  // --- I6: two tabs. off in this tab, on from the other: one look-up; unrelated changes and repeated toggles do not multiply requests
  await otherTab(b, { tw: false }); await p.waitForTimeout(500);
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; fakeItems = [item('sw0002', 'Boba Fett', 0.9)];
  tw.body = u => body(/sw0002$/.test(qOf(u)) ? [row({ price: 610, title: 'LEGO sw0002 Boba Fett' })] : [row({ price: 700, title: 'LEGO sw002 Boba' })]);
  await scanBy(p, () => pick(p)); await p.waitForTimeout(600);
  const i6a = tw.hits.length, i6aRow = await rowText(p);
  await p.evaluate(() => { window.__sr.length = 0; });
  await otherTab(b, { tw: true }); await p.waitForTimeout(900); await settle(p);
  const i6b = tw.hits.length, i6bRow = await rowText(p);
  await p.waitForTimeout(3000);
  const i6sr = (await srLog(p)).filter(e => /台灣賣場開價/.test(e[1]));
  await otherTab(b, { currency: '$' }); await p.waitForTimeout(500);
  const i6c = tw.hits.length;
  for (let i = 0; i < 4; i++) { await otherTab(b, { tw: false }); await p.waitForTimeout(120); await otherTab(b, { tw: true }); await p.waitForTimeout(120); }
  await p.waitForTimeout(800);
  const i6d = tw.hits.length, i6dRow = await rowText(p);
  ok('X2 I6 off: no request; switched on from the other tab: both spellings asked once and the price shown', i6a === 0 && i6aRow === '(none)' && i6b === 2 && /^NT\$610～700/.test(i6bRow), i6a + ' ' + i6aRow + ' -> ' + i6b + ' ' + i6bRow);
  ok('X2 I6 an unrelated change and four more off/on rounds in the other tab ask nothing more; the row is not stuck', i6c === 2 && i6d === 2 && /^NT\$610～700/.test(i6dRow) && await pend(p) === 0, i6c + ',' + i6d + ' ' + i6dRow);
  ok('X2 I6 the price found after the other tab switched on is announced once', i6sr.length === 1, JSON.stringify(i6sr));

  // --- I7: off -> on from the other tab while the first of two requests is still out: one look-up, one announcement
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; tw.delay = 1800; fakeItems = [item('sw0003', 'Leia', 0.9)];
  tw.body = u => body(/sw0003$/.test(qOf(u)) ? [row({ price: 410, title: 'LEGO sw0003 Leia' })] : [row({ price: 450, title: 'LEGO sw003 Leia' })]);
  await p.evaluate(() => { window.__sr.length = 0; });
  await scanBy(p, () => pick(p)); await p.waitForTimeout(300);
  await otherTab(b, { tw: false }); await p.waitForTimeout(200); await otherTab(b, { tw: true }); await p.waitForTimeout(200);
  const i7mid = tw.hits.length, i7midRow = await rowText(p);
  await p.waitForTimeout(4500); await settle(p); await p.waitForTimeout(3200);
  const i7 = await rowText(p), i7sr = (await srLog(p)).filter(e => /台灣賣場開價/.test(e[1]));
  ok('X2 I7 off and on again during a look-up: same look-up, two requests, price shown, announced once, nothing pending', i7mid === 1 && tw.hits.length === 2 && /^NT\$410～450/.test(i7) && i7sr.length === 1 && await pend(p) === 0, i7mid + ' (' + i7midRow + ') -> ' + tw.hits.length + ' ' + i7 + ' announcements=' + i7sr.length);
  // off during the first request and left off: nothing more is sent, nothing is kept; on again later asks afresh
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; fakeItems = [item('sw0004', 'Luke', 0.9)];
  tw.body = u => body(/sw0004$/.test(qOf(u)) ? [row({ price: 510, title: 'LEGO sw0004 Luke' })] : [row({ price: 550, title: 'LEGO sw004 Luke' })]);
  await scanBy(p, () => pick(p)); await p.waitForTimeout(300);
  await otherTab(b, { tw: false }); await p.waitForTimeout(4500);
  const i7c = tw.hits.length, i7cKept = await p.evaluate(() => Object.keys(twKnown).join(','));
  tw.delay = 0; await otherTab(b, { tw: true }); await p.waitForTimeout(900); await settle(p);
  ok('X2 I7 off during the first request: one request, nothing kept, nothing pending; on again asks both spellings afresh', i7c === 1 && i7cKept === '' && tw.hits.length === 3 && /^NT\$510～550/.test(await rowText(p)) && await pend(p) === 0, i7c + ' kept=[' + i7cKept + '] -> ' + tw.hits.length + ' ' + await rowText(p));
  // off during the LAST (here: only) request of a set
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; tw.delay = 1800; fakeItems = [vset('75192-1', 'Millennium Falcon')];
  tw.body = () => body([row({ price: 25000, title: 'LEGO 樂高 75192 千年鷹 全新' })]);
  await scanBy(p, () => pick(p)); await p.waitForTimeout(300);
  await otherTab(b, { tw: false }); await p.waitForTimeout(3000);
  const i7d = tw.hits.length, i7dKept = await p.evaluate(() => Object.keys(twKnown).join(','));
  tw.delay = 0; await otherTab(b, { tw: true }); await p.waitForTimeout(900); await settle(p);
  console.log('INFO X2 I7 switch off during the only request of a set: requests ' + i7d + ', kept in memory [' + i7dKept + ']; on again -> requests ' + tw.hits.length + ', row "' + await rowText(p) + '"');
  ok('X2 I7 off during the last request: no further request then or after switching on again, and the row is not stuck', i7d === 1 && tw.hits.length <= 2 && /^NT\$25,000/.test(await rowText(p)) && await pend(p) === 0, i7d + ' -> ' + tw.hits.length + ' ' + await rowText(p));

  // --- I8: a set whose own name holds a model code; the same listings when the service sent no name
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; fakeItems = [vset('42138-1', 'Ford Mustang Shelby® GT500®')];
  const gt = () => body([5200, 5600, 5900, 6100].map((pr, i) => row({ price: pr, title: 'LEGO 樂高 42138 福特野馬 Ford Mustang Shelby GT500 全新未拆 第' + i + '家' })).concat([row({ price: 5000, title: 'LEGO 42138 Shelby GT500 贈 hp150' }), row({ price: 90, title: 'LEGO 42138 970c00pb0446 腿' })]));
  tw.body = gt;
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(200);
  const i8 = await rowText(p), i8Win = await winText(p);
  ok('X2 I8 set 42138: GT500 from its own name is not "another number"; a figure number and a printed-part number are set apart', /^NT\$5,200～6,100.*4 筆在賣・中位數 NT\$5,750/.test(i8) && /可能不是完整一盒（2）/.test(i8Win) && tw.hits.length === 1, i8 + ' :: ' + asked());
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; fakeItems = [item('42138-1', undefined, 0.9, { type: 'set', category: 'Technic', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=42138-1' }] })];
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(200);
  const i8b = await rowText(p), i8bName = await p.locator('#results h2').first().textContent();
  console.log('INFO X2 I8 same listings, result without a name ("' + i8bName + '"): row "' + i8b + '"');
  ok('X2 I8 a result with no name: no error, a row is shown (the model code can then not be excused)', /沒找到確定是完整一盒又還在賣的。另有 6 筆不確定。|^NT\$/.test(i8b), i8b);
  // a figure with no name
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; fakeItems = [item('sw0585', undefined, 0.9)]; second = 'ok';
  tw.body = u => /sw585$/.test(qOf(u)) ? body([row({ price: 300, title: 'LEGO sw585 Clone 二手' })]) : body([row({ price: 250, title: 'LEGO sw0585 Clone' })]);
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(200);
  ok('X2 I8 a figure with no name is looked up as usual', /^NT\$250～300/.test(await rowText(p)) && tw.hits.length === 2, await rowText(p));

  // --- I9: rows without nindex/oid that come back under both spellings are counted once each
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; fakeItems = [item('sw0585', 'Clone Trooper', 0.9)];
  const bare = () => [1, 2, 3].map(i => { const r = row({ price: 400 + i * 10, title: 'LEGO sw0585 Clone 第' + i + '家', shop: { name: 'S' + i, username: 'same' + i } }); delete r.nindex; delete r.oid; return r; });
  tw.body = () => body(bare());
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(200);
  const i9 = await rowText(p);
  ok('X2 I9 id-less rows returned for both spellings: three listings, not one and not six', /^NT\$410～430.*3 筆在賣/.test(i9), i9);
  // partial + id-less
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; });
  tw.hits = []; tw.body = u => /sw585$/.test(qOf(u)) ? '<html>' : body(bare());
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(200);
  ok('X2 I9 id-less rows with one spelling unreadable: still three', /^NT\$410～430.*3 筆在賣/.test(await rowText(p)), await rowText(p));
  await x.close();
  }
