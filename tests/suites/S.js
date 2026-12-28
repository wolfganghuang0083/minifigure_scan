  /* ---------- S. the switch is honoured in the middle of a look-up and across tabs, no extra requests, dates and texts ---------- */
  {
  reset();
  let seq = 0;
  const row = o => { seq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'o' + seq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0585 Clone Trooper', affurl: '/r/?i=tw_bid_shopee&id=' + seq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + seq + '&rs=1.abc',
    image: 'https://img2.biggo.com/190x,abc/https://cf.shopee.tw/file/' + seq, currency: 'TWD', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + seq, username: 'seller' + seq } }, o); };
  const body = list => ({ result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list });
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const asked = () => tw.hits.map(h => qOf(h.url)).join(' | ');
  const rowText = p => p.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 20000 }).catch(() => {}); };
  // on: true / false sets the switch, null saves the settings unchanged
  const setTw = async (p, on) => { await p.click('[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await p.waitForTimeout(450); if (on === true) await p.locator('#sTw').check(); else if (on === false) await p.locator('#sTw').uncheck(); await p.click('#formSettings [type="submit"]'); await p.waitForTimeout(450); };
  const droid = u => body(/sw0{1,3}1a$/.test(qOf(u)) ? [row({ price: 300, title: 'LEGO sw0001a Battle Droid' }), row({ price: 340, title: 'LEGO sw001a 二手' })] : []);

  // --- S1: the switch is turned off while the first of two requests is out
  const x = await mk({ hasTouch: true }); const p = await x.newPage(); watch(p);
  tw.delay = 3500; tw.body = droid;
  fakeItems = [item('sw0001a', 'Battle Droid', 0.93)];
  await openScan(p); await scanBy(p, () => pick(p));
  let t0 = Date.now(); while (tw.hits.length < 1 && Date.now() - t0 < 4000) await p.waitForTimeout(30);
  const inFlight = tw.hits.length;
  await setTw(p, false);
  const atOff = tw.hits.length, savedOff = await p.evaluate(() => JSON.parse(localStorage.getItem('mfs.settings')).tw);
  await p.waitForTimeout(8500);                    // long enough for the first answer and for a second request to come and go
  ok('S1 the switch was saved as off while exactly one request was out', inFlight === 1 && atOff === 1 && savedOff === false, JSON.stringify([inFlight, atOff, savedOff]));
  ok('S1 after the switch is off no further request is sent (the second spelling is not asked)', tw.hits.length === 1, asked());
  ok('S1 with the switch off the card has no price row', await p.locator('#results .twrow').count() === 0, await rowText(p));
  tw.delay = 0;
  await setTw(p, true); await settle(p); await p.waitForTimeout(200);
  const backOn = await rowText(p);
  await p.locator('.twrow [data-act="tw-open"]').click({ timeout: 5000 }).catch(() => {}); await p.waitForTimeout(450);
  const backNote = await p.locator('#twBody').textContent();
  ok('S1 switched on again: both spellings are asked afresh and the half-finished answer was not kept', /^NT\$300～340/.test(backOn) && tw.hits.length === 3 && asked() === 'LEGO sw0001a | LEGO sw0001a | LEGO sw001a' && !/有一種編號寫法這次沒查到/.test(backNote), backOn + ' :: ' + asked());
  await p.locator('#dlgTw [data-act="close-dlg"]').first().click().catch(() => {}); await p.waitForTimeout(400);
  await x.close();

  // --- S1b: off and on again while the first request is still out: one lookup, two requests, a full answer
  const x2 = await mk({ hasTouch: true }); const pb = await x2.newPage(); watch(pb);
  tw.hits = []; tw.delay = 6000; tw.body = droid;
  fakeItems = [item('sw0001a', 'Battle Droid', 0.93)];
  await openScan(pb); await scanBy(pb, () => pick(pb));
  await setTw(pb, false); await setTw(pb, true);
  const during = tw.hits.length;
  await pb.waitForTimeout(9000); await settle(pb); await pb.waitForTimeout(300);
  ok('S1b off then on again during a lookup: the same lookup finishes with a price, two requests in all', during === 1 && tw.hits.length === 2 && /^NT\$300～340/.test(await rowText(pb)), during + ' -> ' + asked() + ' :: ' + await rowText(pb));
  tw.delay = 0;

  // --- S2: pressing "save" in settings is not a retry
  tw.hits = []; tw.mode = 'fail';
  fakeItems = [item('hp100', 'Harry', 0.9)]; await scanBy(pb, () => pick(pb)); await settle(pb); await pb.waitForTimeout(200);
  const f1 = tw.hits.length, failText = await rowText(pb);
  await setTw(pb, null); await pb.waitForTimeout(500);
  const f2 = tw.hits.length;
  await setTw(pb, null); await pb.waitForTimeout(500);
  const f3 = tw.hits.length;
  ok('S2 after a failed lookup, saving the settings unchanged does not ask BigGo again', /^讀不到台灣賣場的開價/.test(failText) && f1 === 1 && f2 === 1 && f3 === 1, [f1, f2, f3].join(',') + ' ' + failText);
  ok('S2 the failure row is still there after saving', /^讀不到台灣賣場的開價/.test(await rowText(pb)), await rowText(pb));
  tw.mode = 'ok'; tw.body = u => body(qOf(u) === 'LEGO hp100' ? [row({ price: 250, title: 'LEGO hp100 Harry' })] : []);
  await setTw(pb, false); await setTw(pb, true); await settle(pb); await pb.waitForTimeout(200);
  ok('S2 turning the switch off and on again does ask once more', /^NT\$250/.test(await rowText(pb)) && tw.hits.length === 2, tw.hits.length + ' ' + await rowText(pb));

  // --- S5: the texts say a reopened history entry is looked up too, and that is what happens
  const help = await pb.locator('#sTwHelp').textContent(), about = await pb.locator('#dlgSettings .about').textContent();
  ok('S5 settings help and the about text mention looking a number up and reopening a history entry', /辨識出人偶或套組、用編號查到一款，或打開一筆掃描紀錄後，會把編號送到 BigGo 比價，查蝦皮、露天等賣場現在的開價。/.test(help) && /只會送出編號（例如 st003），不會送出照片。$/.test(help) &&
    /台灣賣場的開價來自 BigGo 比價：辨識出人偶或套組、用編號查到一款，或打開一筆掃描紀錄後，網頁會把編號（不含照片）傳給它查。/.test(about) && !/（或打開一筆掃描紀錄）/.test(help + about), help + ' // ' + (about.match(/台灣賣場的開價來自[^。]*。/) || [''])[0]);
  const hb5 = tw.hits.length;
  await pb.reload(); await pb.waitForTimeout(500);
  await pb.evaluate(() => { location.hash = '#history'; }); await pb.waitForSelector('[data-act="hist-open"]'); await pb.waitForTimeout(300);
  const hList = tw.hits.length;
  await pb.locator('[data-act="hist-open"]').first().click(); await pb.waitForSelector('#results .twrow'); await settle(pb); await pb.waitForTimeout(300);
  ok('S5 reload and the history list ask nothing; opening the entry asks for its number (records behaviour)', hList === hb5 && tw.hits.length === hb5 + 1 && qOf(tw.hits[hb5].url) === 'LEGO hp100', hList - hb5 + ' then ' + tw.hits.slice(hb5).map(h => qOf(h.url)).join(' | '));
  // the texts also say: a number that is typed is looked up in the page's own files, and only one that is found is sent to BigGo — by its catalogue number
  cat.mode = 'on'; cat.hits = [];
  cat.files = { 'fig/hp-0.json': { colors: {}, parts: {}, figs: { hp150: { rb: 'fig-000150', name: 'Ron Weasley', year: 2002, theme: 'Harry Potter', nsets: 0, parts: [], sets: [] } } } };
  tw.body = u => body(qOf(u) === 'LEGO hp150' ? [row({ price: 275, title: 'LEGO hp150 Ron' })] : []);
  const pf = await x2.newPage(); watch(pf);
  await openScan(pf); await pf.waitForTimeout(300);
  const hf0 = tw.hits.length;
  await pf.fill('#findQ', 'hp999'); await pf.press('#findQ', 'Enter');
  await pf.waitForFunction(() => { const h = document.querySelector('#resHead'); return h && /找不到/.test(h.textContent); }); await pf.waitForTimeout(500);
  const missHead = await pf.locator('#resHead').textContent(), missAsked = tw.hits.length - hf0;
  await pf.fill('#findQ', ' HP150 '); await pf.press('#findQ', 'Enter');
  await pf.waitForSelector('#results .twrow'); await settle(pf); await pf.waitForTimeout(300);
  ok('S5 a typed number that the catalogue does not have is not sent to BigGo', missHead === '目錄裡找不到「hp999」' && missAsked === 0, missHead + ' requests: ' + missAsked);
  ok('S5 a typed number that is found is asked once, by its catalogue number, and the card shows the price', tw.hits.length - hf0 === 1 && qOf(tw.hits[hf0].url) === 'LEGO hp150' && /^NT\$275/.test(await rowText(pf)) && (await pf.locator('.match h2').textContent()) === 'Ron Weasley',
    tw.hits.slice(hf0).map(h => qOf(h.url)).join(' | ') + ' :: ' + await rowText(pf));
  cat.mode = 'off'; cat.files = {};
  await x2.close();

  // --- S3: the switch is changed from another tab
  const w = await mk({ hasTouch: true }); const p1 = await w.newPage(); watch(p1); const p2 = await w.newPage(); watch(p2);
  tw.hits = []; tw.delay = 0; tw.mode = 'ok';
  tw.body = u => body(/sw0?002$/.test(qOf(u)) ? [row({ price: 610, title: 'LEGO sw0002 Boba Fett' })] : []);
  await openScan(p1); await openScan(p2);
  await p1.bringToFront(); await setTw(p1, false);
  fakeItems = [item('sw0002', 'Boba Fett', 0.9)]; await scanBy(p1, () => pick(p1)); await p1.waitForTimeout(300);
  ok('S3 tab 1 switched off: a scan asks nothing and shows no row', tw.hits.length === 0 && await p1.locator('#results .twrow').count() === 0, String(tw.hits.length));
  await p2.bringToFront(); await setTw(p2, true); await p1.bringToFront();
  await p1.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return r && !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 4000 }).catch(() => {});
  const t3 = await rowText(p1);
  ok('S3 switched on from another tab: the result on screen is looked up, it does not sit on "looking up…"', /^NT\$610/.test(t3) && tw.hits.length === 2, t3 + ' (requests: ' + asked() + ')');
  const h3 = tw.hits.length;
  await p2.evaluate(() => { const s = JSON.parse(localStorage.getItem('mfs.settings')); s.currency = 'T1'; localStorage.setItem('mfs.settings', JSON.stringify(s)); }); await p1.waitForTimeout(500);
  ok('S3 another settings change from the other tab asks nothing', tw.hits.length === h3 && /^NT\$610/.test(await rowText(p1)), tw.hits.length + '/' + h3);
  // a failed lookup in tab 1 is not retried because the other tab stored something
  tw.hits = []; tw.mode = 'fail';
  fakeItems = [item('hp101', 'Ron', 0.9)]; await scanBy(p1, () => pick(p1)); await settle(p1); await p1.waitForTimeout(200);
  const g1 = tw.hits.length;
  await p2.evaluate(() => { const s = JSON.parse(localStorage.getItem('mfs.settings')); s.currency = 'T2'; localStorage.setItem('mfs.settings', JSON.stringify(s)); localStorage.setItem('mfs.collection', JSON.stringify([{ id: 'sw0002', type: 'fig', name: 'Boba Fett', qty: 1 }])); }); await p1.waitForTimeout(600);
  ok('S3 a failed lookup is not repeated when the other tab stores something', g1 === 1 && tw.hits.length === 1 && /^讀不到台灣賣場的開價/.test(await rowText(p1)), g1 + ' -> ' + tw.hits.length + ' ' + await rowText(p1));
  tw.mode = 'ok';
  await w.close();

  // --- S4: the window says on which day the prices were fetched
  const y = await mk({ hasTouch: true, timezoneId: 'Asia/Taipei' }); const r = await y.newPage(); watch(r);
  await r.clock.install({ time: new Date('2026-12-20T14:05:00+08:00') });
  tw.hits = []; tw.delay = 0; tw.mode = 'ok';
  tw.body = u => body(qOf(u) === 'LEGO sw0585' ? [row({ price: 448 }), row({ price: 520, title: '樂高 SW0585 全新' })] : []);
  fakeItems = [item('sw0585', 'Clone Trooper', 0.93)];
  await openScan(r); await scanBy(r, () => pick(r)); await settle(r);
  const fresh = await rowText(r);
  const foot = () => r.evaluate(() => { const h = document.querySelectorAll('#twBody .help'); return h.length ? h[h.length - 1].textContent : '(window not open)'; });
  await r.click('.twrow [data-act="tw-open"]'); await r.waitForSelector('#dlgTw[open]'); await r.waitForTimeout(450);
  const foot1 = await foot();
  ok('S4 fetched today: the footer says "今天" and the time', /BigGo 比價 ↗，今天 14:0[5-9] 查詢。/.test(foot1), foot1);
  await r.locator('#dlgTw [data-act="close-dlg"]').first().click(); await r.waitForTimeout(400);
  await r.clock.fastForward(26 * 60 * 60 * 1000);          // the page is left open for 26 hours
  tw.mode = 'fail'; const hb4 = tw.hits.length;
  await scanBy(r, () => pick(r)); await r.clock.runFor(2000); await r.waitForTimeout(300);
  const stale = await rowText(r);
  ok('S4 26 hours later the lookup is repeated once; it fails and the old answer stays (records behaviour)', stale === fresh && tw.hits.length - hb4 === 2, stale + ' new requests: ' + (tw.hits.length - hb4));
  await r.locator('.twrow [data-act="tw-open"]').click({ timeout: 5000 }).catch(() => {}); await r.clock.runFor(1000); await r.waitForTimeout(400);
  const foot2 = await foot();
  ok('S4 a day-old answer carries its date in the footer, not only HH:MM', /BigGo 比價 ↗，12\/20 14:0[5-9] 查詢。/.test(foot2), foot2);
  tw.mode = 'ok';
  await y.close();

  // --- S6: cookies. The only cookie BigGo sets is hc2 on api.biggo.com, without a Domain attribute
  const z = await mk({ hasTouch: true }); const c = await z.newPage(); watch(c);
  const imgCk = [], apiCk = [];
  await z.route('https://img2.biggo.com/**', async route => { const h = await route.request().allHeaders().catch(() => ({})); imgCk.push(h.cookie || ''); return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }); });
  await z.route('https://api.biggo.com/**', async route => { const h = await route.request().allHeaders().catch(() => ({})); apiCk.push(h.cookie || ''); return route.fallback(); });
  await z.addCookies([{ name: 'hc2', value: 'seeded', domain: 'api.biggo.com', path: '/', secure: true, sameSite: 'None' }]);
  tw.hits = []; tw.delay = 0;
  tw.body = u => body(/sw0?585$/.test(qOf(u)) ? [row({ price: 448 }), row({ price: 480, title: 'LEGO sw0585 二手' }), row({ price: 520, title: '樂高 SW585 全新' })] : /st003$/.test(qOf(u)) ? [row({ price: 1325, title: 'LEGO st003 Will' })] : []);
  fakeItems = [item('sw0585', 'Clone Trooper', 0.93)];
  await openScan(c); await scanBy(c, () => pick(c)); await settle(c);
  await c.click('.twrow [data-act="tw-open"]'); await c.waitForSelector('#dlgTw[open]'); await c.waitForTimeout(900);
  ok('S6 the cookie BigGo really sets (hc2, host-only on api.biggo.com) goes out with neither the search nor the thumbnails', apiCk.length === 2 && apiCk.every(v => v === '') && imgCk.length === 3 && imgCk.every(v => v === ''), 'search: ' + JSON.stringify(apiCk) + ' thumbnails: ' + JSON.stringify(imgCk));
  await c.locator('#dlgTw [data-act="close-dlg"]').first().click(); await c.waitForTimeout(400);
  await z.addCookies([{ name: 'sid', value: 'made-up', domain: '.biggo.com', path: '/', secure: true, sameSite: 'None' }]);
  imgCk.length = 0; apiCk.length = 0;
  fakeItems = [item('st003', 'Will', 0.9)]; await scanBy(c, () => pick(c)); await settle(c);
  await c.click('.twrow [data-act="tw-open"]'); await c.waitForSelector('#dlgTw[open]'); await c.waitForTimeout(900);
  ok('S6 (records behaviour) a made-up cookie for all of .biggo.com with SameSite=None would ride on a thumbnail, as on any <img>; the search stays without cookies', apiCk.length === 1 && apiCk[0] === '' && imgCk.length === 1 && imgCk[0] === 'sid=made-up', 'search: ' + JSON.stringify(apiCk) + ' thumbnails: ' + JSON.stringify(imgCk));
  await z.close();
  }
