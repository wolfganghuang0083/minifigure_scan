// navigation: cell -> card -> 回到搜尋, back/forward, tabs, #search=<text>
const { BASE, open, shot, ok, settled, shown, finish } = require('./h.js');
(async () => {
  const { browser, page, ctl, ctx } = await open();
  await ctx.addInitScript(() => { if (!localStorage.getItem('mfs.collection')) localStorage.setItem('mfs.collection', JSON.stringify([{ id: 'sw0585', type: 'fig', name: 'Stormtrooper', qty: 1, cond: 'U' }])); });
  await page.goto(BASE + '#scan'); await page.waitForSelector('#formFind');      // the bare address is the search page now (tL1 checks that); this trail starts on the scan page as before
  const tap = async sel => { await page.waitForTimeout(400); await page.click(sel); };
  const where = () => page.evaluate(() => ({ hash: location.hash, view: Array.from(document.querySelectorAll('main > section')).filter(s => !s.hidden).map(s => s.id).join(), title: document.querySelector('#viewTitle').textContent, cur: (document.querySelector('.tabbar a[aria-current]') || {}).textContent, y: Math.round(scrollY), doc: document.title }));
  await tap('.tabbar a[data-tab="search"]'); await settled(page); await page.waitForSelector('#sResults .cell');
  let w = await where();
  ok('tab 搜尋 opens the page; title and current tab', w.hash === '#search' && w.view === 'view-search' && w.title === '搜尋' && w.cur.trim() === '搜尋' && /^搜尋｜/.test(w.doc), JSON.stringify(w));
  ok('tab order: 紀錄 統計 (掃描) 收藏 搜尋', await page.evaluate(() => Array.from(document.querySelectorAll('.tabbar a')).map(a => a.textContent.trim() || '(' + a.getAttribute('aria-label') + ')').join(' ')) === '紀錄 統計 (掃描) 收藏 搜尋');
  // state to keep: text, sort, folded group, more rows, scroll
  await page.fill('#sQ', 'trooper'); await page.press('#sQ', 'Enter'); await settled(page);
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'theme'); await settled(page);
  await tap('#sResults .sg button >> nth=0'); await settled(page);
  const before = await page.evaluate(() => ({ n: document.querySelectorAll('#sResults .cell').length, sum: __sum(), folded: document.querySelector('#sResults .sg button').getAttribute('aria-expanded'), ids: Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 60).map(c => c.dataset.id).join() }));
  const target = await page.evaluate(() => document.querySelectorAll('#sResults .cell')[40].dataset.id);
  await page.locator('#sResults .cell[data-id="' + target + '"]').scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy(0, 120));
  const y0 = await page.evaluate(() => Math.round(scrollY));
  await tap('#sResults .cell[data-id="' + target + '"]');
  await page.waitForSelector('#resHead'); await page.waitForFunction(() => document.querySelector('[data-act="row-back"]'));
  w = await where();
  ok('a cell opens that figure\'s card at the top of the page', w.hash === '#find=' + target && w.view === 'view-scan' && w.y === 0 && w.title === '查編號', JSON.stringify(w));
  ok('the card ends with 回到搜尋', await page.textContent('[data-act="row-back"]') === '回到搜尋', await page.textContent('[data-act="row-back"]'));
  await shot(page, 't16-card', true);
  await page.locator('[data-act="row-back"]').scrollIntoViewIfNeeded();
  await tap('[data-act="row-back"]'); await page.waitForFunction(() => location.hash === '#search'); await settled(page);
  let after = await page.evaluate(() => ({ n: document.querySelectorAll('#sResults .cell').length, sum: __sum(), folded: document.querySelector('#sResults .sg button').getAttribute('aria-expanded'), ids: Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 60).map(c => c.dataset.id).join(), y: Math.round(scrollY), focus: document.activeElement.dataset.id || document.activeElement.id || document.activeElement.tagName, q: document.querySelector('#sQ').value, sort: document.querySelector('#sSort').value }));
  ok('回到搜尋: list as it was (text, sort, folded group, rows)', after.n === before.n && after.sum === before.sum && after.folded === 'false' && after.ids === before.ids && after.q === 'trooper' && after.sort === 'theme', JSON.stringify(after).slice(0, 200));
  ok('回到搜尋: scrolled where it was', after.y === y0, after.y + ' want ' + y0);
  ok('回到搜尋: focus on the cell that was opened', after.focus === target, after.focus);
  // browser back / forward
  await tap('#sResults .cell[data-id="' + target + '"]'); await page.waitForSelector('[data-act="row-back"]');
  await page.goBack(); await shown(page, 'search'); await settled(page);
  after = await page.evaluate(() => ({ y: Math.round(scrollY), focus: document.activeElement.dataset.id, hash: location.hash }));
  ok('browser back from the card: same place, focus on the cell', after.hash === '#search' && after.y === y0 && after.focus === target, JSON.stringify(after));
  await page.goForward(); await page.waitForSelector('#resHead');
  w = await where();
  ok('browser forward: the card again, still with 回到搜尋', w.hash === '#find=' + target && await page.textContent('[data-act="row-back"]') === '回到搜尋', JSON.stringify(w));
  // from the card to another tab and back to search by the tab bar
  await tap('.tabbar a[data-tab="collection"]'); await page.waitForSelector('#colList');
  w = await where(); ok('collection tab from the card', w.view === 'view-collection', JSON.stringify(w));
  await tap('.tabbar a[data-tab="search"]'); await shown(page, 'search'); await settled(page);
  after = await page.evaluate(() => ({ n: document.querySelectorAll('#sResults .cell').length, sum: __sum(), q: document.querySelector('#sQ').value, sort: document.querySelector('#sSort').value, y: Math.round(scrollY), folded: document.querySelector('#sResults .sg button').getAttribute('aria-expanded') }));
  ok('leaving for another tab and coming back: everything as it was, same scroll position', after.n === before.n && after.sum === before.sum && after.q === 'trooper' && after.sort === 'theme' && after.folded === 'false' && after.y === y0, JSON.stringify(after));
  // back/forward across the four pages
  const trail = [];
  for (let i = 0; i < 4; i++) { await page.goBack(); await page.waitForTimeout(250); trail.push((await where()).view + (await where()).hash); }
  ok('back four times: collection, card, search, the first page', trail.join(' ') === 'view-collection#collection view-scan#find=' + target + ' view-search#search view-scan#scan', trail.join(' '));
  const fw = [];
  for (let i = 0; i < 4; i++) { await page.goForward(); await page.waitForTimeout(250); fw.push((await where()).view); }
  ok('forward four times: search, card, collection, search', fw.join(' ') === 'view-search view-scan view-collection view-search', fw.join(' '));
  // card from the collection still says 回到收藏
  await tap('.tabbar a[data-tab="collection"]'); await page.waitForSelector('#colList [data-act="edit"]');
  await tap('#colList [data-act="edit"]'); await page.waitForSelector('#dlgItem[open]');
  await page.waitForFunction(() => document.querySelector('[data-act="info-row"]') && !document.querySelector('[data-act="info-row"]').closest('[hidden]'));
  await tap('[data-act="info-row"]'); await page.waitForSelector('[data-act="row-back"]');
  ok('card opened from the collection still ends with 回到收藏', await page.textContent('[data-act="row-back"]') === '回到收藏');
  // same figure from search afterwards: 回到搜尋
  await tap('.tabbar a[data-tab="search"]'); await shown(page, 'search'); await settled(page);
  await page.fill('#sQ', 'sw0585'); await page.press('#sQ', 'Enter'); await settled(page);
  await tap('#sResults .cell[data-id="sw0585"]'); await page.waitForSelector('[data-act="row-back"]');
  ok('the same figure opened from search afterwards ends with 回到搜尋', await page.textContent('[data-act="row-back"]') === '回到搜尋');
  // a set cell, then a figure inside the set, then back twice
  await page.goBack(); await shown(page, 'search'); await settled(page);
  await tap('.skind:has(input[value="set"])'); await settled(page);
  await page.fill('#sQ', '75810'); await page.press('#sQ', 'Enter'); await settled(page);
  await tap('#sResults .cell[data-id="75810-1"]'); await page.waitForSelector('#resHead');
  await page.waitForFunction(() => document.querySelector('[data-act="row-back"]'));
  w = await where();
  ok('a set cell opens the set card with 回到搜尋', w.hash === '#find=75810-1' && await page.textContent('[data-act="row-back"]') === '回到搜尋', JSON.stringify(w));
  const small = await page.evaluate(() => Array.from(document.querySelectorAll('#results .thumb img, #results .pic img')).map(i => i.getAttribute('src')));
  ok('set card: figures inside use the small picture; the big picture on top stays full', small.filter(u => /\/thumbs\/.+\/250x250p\.jpg$/.test(u)).length >= 3 && small.some(u => /cdn\.rebrickable\.com\/media\/sets\//.test(u) && !/thumbs/.test(u)), small.slice(0, 4).join(' '));
  await page.goBack(); await shown(page, 'search'); await settled(page);
  ok('back on search: sets, the text and the cell focus are kept', await page.evaluate(() => document.querySelector('input[name="skind"]:checked').value + '|' + document.querySelector('#sQ').value + '|' + document.activeElement.dataset.id) === 'set|75810|75810-1');
  // part window closes when the browser goes back
  await tap('.skind:has(input[value="part"])'); await settled(page);
  await page.fill('#sQ', '3001'); await page.press('#sQ', 'Enter'); await settled(page);
  await tap('#sResults .cell[data-id="3001"]'); await page.waitForSelector('#dlgPart[open]');
  // Back only closes the window, the list stays
  await page.goBack(); await page.waitForFunction(() => !document.querySelector('dialog[open]')); await page.waitForTimeout(200);
  w = await where();
  ok('browser back with the part window open: it closes and the list is still there', !(await page.evaluate(() => !!document.querySelector('dialog[open]'))) && w.view === 'view-search' && await page.evaluate(() => document.querySelector('#sQ').value) === '3001', JSON.stringify(w));
  // the number box: name typed there -> link to search
  await page.goto(BASE + '#scan'); await page.waitForSelector('#formFind');
  await page.fill('#findQ', 'will byers'); await page.press('#findQ', 'Enter');
  await page.waitForFunction(() => /查不到|找不到|不是/.test(document.querySelector('#results').innerText));
  const card = await page.evaluate(() => ({ text: document.querySelector('#results').innerText.replace(/\s+/g, ' '), links: Array.from(document.querySelectorAll('#results a')).map(a => a.textContent + '|' + a.getAttribute('href')) }));
  ok('number box, text that is not a number: link 到「搜尋」用名稱找', card.links[0] === '到「搜尋」用名稱找|#search=will%20byers', card.links.join(' '));
  ok('number box: the sentence now points at the 搜尋 page', /名稱和零件要到「搜尋」頁找，也可以到下面的網站找。/.test(card.text) && !/零件編號和名稱在這裡查不到/.test(card.text), card.text);
  await shot(page, 't16-notfound');
  await tap('#results a[href^="#search="]'); await shown(page, 'search'); await settled(page);
  w = await where();
  after = await page.evaluate(() => ({ q: document.querySelector('#sQ').value, ids: Array.from(document.querySelectorAll('#sResults .cell')).map(c => c.dataset.id).join(), kind: document.querySelector('input[name="skind"]:checked').value }));
  ok('the link opens search with the text in the box and the address back to #search (the kind is the one last used)', w.hash === '#search' && w.view === 'view-search' && after.q === 'will byers' && after.kind === 'part' && w.y === 0, JSON.stringify(w) + JSON.stringify(after));
  await tap('.skind:has(input[value="fig"])'); await settled(page);
  ok('…and on 人偶 the two figures show', await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).map(c => c.dataset.id).join()) === 'st013,st003');
  await page.goBack(); await page.waitForTimeout(300);
  w = await where();
  ok('back from there returns to the not-found card', w.view === 'view-scan' && /^#find=/.test(w.hash), JSON.stringify(w));
  await page.goForward(); await page.waitForTimeout(300); await settled(page);
  ok('forward again: search still shows the text', await page.inputValue('#sQ') === 'will byers' && (await where()).hash === '#search');
  // a number that is not in the catalogue
  await page.goto(BASE + '#find=zz99999'); await page.waitForFunction(() => /查不到|找不到/.test(document.querySelector('#results').innerText));
  ok('number not in the catalogue: the link carries the number', await page.getAttribute('#results a[href^="#search="]', 'href') === '#search=zz99999');
  // direct links
  await page.goto(BASE + '#search=' + encodeURIComponent('SW585')); await page.waitForFunction(() => location.hash === '#search'); await page.reload(); await settled(page);
  ok('reload on #search: defaults (empty box, everything)', await page.inputValue('#sQ') === '' && /16,868/.test(await page.evaluate(() => __sum())), await page.evaluate(() => __sum()));
  const p2 = await ctx.newPage(); const errs2 = []; p2.on('pageerror', e => errs2.push(e.message));
  await p2.goto(BASE + '#search=' + encodeURIComponent('  ＳＷ585 ')); await settled(p2);
  ok('direct #search=<text>: text in the box (cleaned), exact number first, address is #search', await p2.inputValue('#sQ') === 'ＳＷ585' && await p2.evaluate(() => document.querySelector('#sResults .cell').dataset.id) === 'sw0585' && await p2.evaluate(() => location.hash) === '#search', await p2.inputValue('#sQ'));
  await p2.goto(BASE + '#search=%E0%A4%A'); await p2.waitForTimeout(400); await settled(p2).catch(() => {});
  ok('direct #search= with broken encoding: no error, page works', errs2.length === 0 && await p2.evaluate(() => !document.querySelector('#view-search').hidden), errs2.join());
  await p2.goto(BASE + '#search=' + encodeURIComponent('<img src=x onerror="window.__x=1">' + 'x'.repeat(300))); await p2.waitForTimeout(400); await settled(p2).catch(() => {});
  ok('direct #search= with markup and 300 characters: cut to 60, nothing runs', (await p2.inputValue('#sQ')).length === 60 && await p2.evaluate(() => window.__x === undefined) && errs2.length === 0, (await p2.inputValue('#sQ')).length);
  await p2.close();
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  ok('asking-price look-ups from the cards went to the local stand-in only', ctl.tw.length > 0 && ctl.tw.every(u => /^https:\/\/api\.biggo\.com\//.test(u)), ctl.tw.length);
  finish('t16');
  await browser.close();
})();
