  /* ---------- X3. the window closed from another tab, when the row is announced ---------- */
  {
  reset();
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'o' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0585 Clone Trooper', affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + seq + '&rs=1.abc',
    image: 'https://cf.shopee.tw/file/' + seq, currency: 'TWD', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'seller' + seq } }, o); };
  const body = list => ({ result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list });
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const rowText = p => p.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 30000 }).catch(() => {}); };
  const otherTab = (pg, patch) => pg.evaluate(o => { const s = JSON.parse(localStorage.getItem('mfs.settings') || '{}'); Object.assign(s, o); localStorage.setItem('mfs.settings', JSON.stringify(s)); }, patch);
  const srWatch = p => p.evaluate(() => { window.__sr = []; new MutationObserver(() => { window.__sr.push([Math.round(performance.now()), document.querySelector('#sr').textContent]); }).observe(document.querySelector('#sr'), { childList: true, characterData: true, subtree: true }); });
  const srLog = p => p.evaluate(() => window.__sr.slice());
  const stayed = (log, re) => { const hit = log.filter(e => re.test(e[1])), last = hit[hit.length - 1]; if (!last) return -1; const nx = log.find(e => e[0] > last[0]); return nx ? nx[0] - last[0] : 99999; };

  const x = await mk({ hasTouch: true }); const p = await x.newPage(); watch(p); const b = await x.newPage(); watch(b);
  await openScan(p); await openScan(b); await p.bringToFront(); await srWatch(p);
  tw.body = u => body(/sw585$/.test(qOf(u)) ? [row({ price: 300, title: 'LEGO sw585 Clone 二手' })] : [row({ price: 250, title: 'LEGO sw0585 Clone' })]);
  fakeItems = [item('sw0585', 'Clone Trooper', 0.9)];

  // --- A: plain case, BigGo answers at once: the result sentence keeps its 2.5 s, then the price, once
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(3300);
  let log = await srLog(p);
  ok('X3 A the result sentence stays about 2.5 s and the price is then announced once', stayed(log, /^找到/) >= 2300 && stayed(log, /^找到/) < 3200 && log.filter(e => /台灣賣場開價 NT\$250 到 NT\$300，2 筆在賣/.test(e[1])).length === 1, 'stayed ' + stayed(log, /^找到/) + ' ms; ' + JSON.stringify(log.map(e => e[1].slice(0, 8))));

  // --- B: the window is open; an unrelated change in the other tab leaves it alone; switching the prices off closes and empties it
  await p.locator('.twrow [data-act="tw-open"]').click(); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(500);
  await otherTab(b, { currency: 'NT$' }); await p.waitForTimeout(400);
  const b1 = await p.evaluate(() => ({ open: document.querySelector('#dlgTw').open, rows: document.querySelectorAll('#twBody .tlist li').length }));
  ok('X3 B an unrelated change in another tab leaves the open window as it is', b1.open && b1.rows === 2, JSON.stringify(b1));
  await otherTab(b, { tw: false }); await p.waitForTimeout(700);
  const b2 = await p.evaluate(() => ({ open: document.querySelector('#dlgTw').open, html: document.querySelector('#twBody').innerHTML.length, row: !!document.querySelector('#results .twrow'), focus: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : '' }));
  ok('X3 B prices switched off in another tab: the window is closed and emptied, the row is gone, focus is on the result heading', !b2.open && b2.html === 0 && !b2.row && b2.focus === 'resHead', JSON.stringify(b2));
  if (b2.open) { await p.locator('#dlgTw .dlg-foot [data-act="close-dlg"]').click(); await p.waitForFunction(() => !document.querySelector('#dlgTw').open); await p.waitForTimeout(400); }      // unpatched page: close it by hand to go on
  await otherTab(b, { tw: true }); await p.waitForTimeout(700);
  const hitsB = tw.hits.length;
  await p.locator('.twrow [data-act="tw-open"]').click(); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(500);
  const b3 = await p.evaluate(() => ({ rows: document.querySelectorAll('#twBody .tlist li').length, imgs: document.querySelectorAll('#twBody .tlist img').length }));
  ok('X3 B switched on again: the row and the window work as before, no new request', b3.rows === 2 && b3.imgs === 2 && hitsB === 2 && /^NT\$250～300/.test(await rowText(p)), JSON.stringify(b3) + ' requests ' + hitsB);
  await p.locator('#dlgTw .dlg-foot [data-act="close-dlg"]').click(); await p.waitForFunction(() => !document.querySelector('#dlgTw').open); await p.waitForTimeout(400);
  // the window closed by hand keeps working with the switch untouched; the settings window is not affected by the new line
  await otherTab(b, { tw: false }); await p.waitForTimeout(500); await otherTab(b, { tw: true }); await p.waitForTimeout(500);
  ok('X3 B off and on with the window closed: row back, nothing asked', /^NT\$250～300/.test(await rowText(p)) && tw.hits.length === 2, await rowText(p) + ' ' + tw.hits.length);

  // --- C: the same photo is scanned again and is still being recognised when the timer fires: nothing is announced then, no error
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; window.__sr.length = 0; });
  tw.hits = [];
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(1500);
  apiDelay = 2500;
  await p.evaluate(() => { document.querySelector('input[name="mode"][value="fig"]').click(); });
  await p.waitForTimeout(1500);                                  // the first timer (2.5 s after the first result) fires while "辨識中"
  const midC = (await srLog(p)).map(e => e[1]);
  await idle(p); await p.waitForTimeout(3200);
  log = await srLog(p);
  apiDelay = 120;
  ok('X3 C timer fires during a rescan: the price is not announced over "辨識中"', !midC.some(t => /台灣賣場開價/.test(t)) && midC.some(t => t === '辨識中'), JSON.stringify(midC.map(t => t.slice(0, 6))));
  ok('X3 C after that rescan the new result sentence is not cut short', stayed(log, /^找到/) >= 2300, 'stayed ' + stayed(log, /^找到/) + ' ms; ' + JSON.stringify(log.map(e => e[1].slice(0, 6))));
  await p.evaluate(() => { document.querySelector('input[name="mode"][value="auto"]').click(); }); await p.waitForTimeout(900); await idle(p); await p.waitForTimeout(500);

  // --- D: the result is replaced by a different figure inside the wait: only the new one's price is announced
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; window.__sr.length = 0; });
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(600);
  fakeItems = [item('sw0002', 'Boba Fett', 0.9)];
  tw.body = u => body(/sw0002$/.test(qOf(u)) ? [row({ price: 610, title: 'LEGO sw0002 Boba Fett' })] : [row({ price: 700, title: 'LEGO sw002 Boba' })]);
  await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(3300);
  log = await srLog(p);
  const said = log.filter(e => /台灣賣場開價/.test(e[1])).map(e => e[1]);
  ok('X3 D a different figure scanned inside the wait: only its price is announced, after its own result sentence had 2.5 s', said.length === 1 && /NT\$610 到 NT\$700/.test(said[0]) && stayed(log, /^找到/) >= 2300, JSON.stringify(said) + ' stayed ' + stayed(log, /^找到/));

  // --- E: the price window is open when the timer fires: nothing is announced (unchanged behaviour)
  await p.evaluate(() => { for (const k in twKnown) delete twKnown[k]; window.__sr.length = 0; });
  await scanBy(p, () => pick(p)); await settle(p);
  await p.locator('.twrow [data-act="tw-open"]').click(); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(3200);
  log = await srLog(p);
  ok('X3 E with a window open when the wait ends the price is not announced', !log.some(e => /台灣賣場開價/.test(e[1])), JSON.stringify(log.map(e => e[1].slice(0, 6))));
  await p.locator('#dlgTw .dlg-foot [data-act="close-dlg"]').click(); await p.waitForFunction(() => !document.querySelector('#dlgTw').open);
  await x.close();
  }
