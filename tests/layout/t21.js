// drawing in batches: things done while the rest of the cells are still on their way
const { BASE, open, ok, settled, shown, finish } = require('./h.js');
(async () => {
  const { browser, page, ctl, ctx } = await open({});
  const cdp = await ctx.newCDPSession(page);
  await page.goto(BASE + '#search'); await settled(page);
  const ids = () => page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).map(c => c.dataset.id));
  const state = () => page.evaluate(() => ({ busy: document.querySelector('#sResults').getAttribute('aria-busy'), n: document.querySelectorAll('#sResults .cell').length, grids: document.querySelectorAll('#sResults .sgrid').length, sum: __sum() }));
  // submit a text and report the state in the same task: the first batch is in, the rest is pending
  const type = t => page.evaluate(t => { const q = document.querySelector('#sQ'); q.value = t; document.querySelector('#formSearch').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    return { busy: document.querySelector('#sResults').getAttribute('aria-busy'), n: document.querySelectorAll('#sResults .cell').length }; }, t);
  // the same list drawn in one go (a group folded and unfolded draws everything at once; a change of view starts with the first cells): what the batches must add up to
  const oneGo = async () => { await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('[data-act="s-group"]').click()); const a = await state(); await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('[data-act="s-group"]').click()); const b = await state(); await page.waitForTimeout(400); return [a, b, await ids()]; };
  await page.click('.skind:has(input[value="part"])'); await settled(page);
  await type('brick'); await settled(page);          // all 26 part lists are in memory from here on
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  let first = await type('plate');
  ok('new text: the first cells are in at once (60 pieces, group titles included), the rest is announced as on its way (aria-busy)', first.n > 40 && first.n <= 60 && first.busy === 'true', JSON.stringify(first));
  await settled(page);
  let batch = await ids(), s = await state(), [a, b, one] = await oneGo();
  ok('new text: the batches add up to the same 500 cells, in the same order, as one drawing', batch.length === 500 && JSON.stringify(batch) === JSON.stringify(one) && s.busy === null && s.grids === 1, batch.length + ' ' + one.length + ' ' + JSON.stringify(s));
  ok('folding a group and unfolding it draws all the cells at once (no batches)', a.n === 500 && a.busy === null && b.n === 500 && b.busy === null, JSON.stringify([a, b]));
  for (const to of ['list', 'grid']) { first = await page.evaluate(() => { document.querySelector('[data-act="s-view"]').click(); return { busy: document.querySelector('#sResults').getAttribute('aria-busy'), n: document.querySelectorAll('#sResults .cell').length }; });
    await settled(page); ok('changing the view (' + to + '): the first cells are in at once, the rest follows, in the end the same 500 in the same order', first.n > 40 && first.n <= 60 && first.busy === 'true' && JSON.stringify(await ids()) === JSON.stringify(one), JSON.stringify(first)); await page.waitForTimeout(400); }

  // a newer text while the batches of the older one are pending
  const two = await page.evaluate(() => { const q = document.querySelector('#sQ'), f = document.querySelector('#formSearch'), go = t => { q.value = t; f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); };
    go('tile'); const n1 = document.querySelectorAll('#sResults .cell').length; go('slope'); return [n1, document.querySelectorAll('#sResults .cell').length, document.querySelector('#sResults').getAttribute('aria-busy')]; });
  await settled(page);
  batch = await ids(); [a, b, one] = await oneGo();
  const names = await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).map(c => c.getAttribute('aria-label') || ''));
  ok('a newer text takes over: only its cells, each once, same as one drawing', two[0] > 40 && two[0] <= 60 && two[1] > 40 && two[1] <= 60 && batch.length === 500 && new Set(batch).size === 500 && JSON.stringify(batch) === JSON.stringify(one) && names.every(n => /slope/i.test(n)), JSON.stringify(two) + ' ' + batch.length + ' ' + names.filter(n => !/slope/i.test(n)).slice(0, 3).join('|'));

  // 顯示更多 pressed while the batches are pending
  first = await page.evaluate(() => { const q = document.querySelector('#sQ'); q.value = 'plate'; document.querySelector('#formSearch').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    const n = document.querySelectorAll('#sResults .cell').length, more = document.querySelector('[data-act="s-page"]'); more.focus(); more.click();
    const tapped = document.querySelectorAll('#sResults .cell').length === n && !/1,000/.test(__sum());
    more.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); more.click();
    return { n, tapped, after: document.querySelectorAll('#sResults .cell').length, busy: document.querySelector('#sResults').getAttribute('aria-busy') }; });
  await settled(page);
  batch = await ids(); s = await state();
  ok('a tap on 顯示更多 in the instant after the list was replaced is not taken (the list has just changed under the finger)', first.tapped === true, JSON.stringify(first));
  const foc = await page.evaluate(() => { const c = Array.from(document.querySelectorAll('#sResults .cell')); return c.indexOf(document.activeElement); });
  [a, b, one] = await oneGo();
  ok('顯示更多 by keyboard while cells are still arriving: 1,000 cells in the end, in order, each once', first.n > 40 && first.n <= 60 && first.busy === 'true' && batch.length === 1000 && new Set(batch).size === 1000 && JSON.stringify(batch) === JSON.stringify(one) && /^前 1,000 筆，共/.test(s.sum), JSON.stringify(first) + ' ' + batch.length + ' ' + s.sum);
  ok('… and the focus lands on the first new cell (number 501)', foc === 500, foc);

  // a group folded while the batches are pending (year sort, grouped)
  await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page);
  first = await page.evaluate(() => { const q = document.querySelector('#sQ'); q.value = 'brick'; document.querySelector('#formSearch').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    const n = document.querySelectorAll('#sResults .cell').length, g = document.querySelector('[data-act="s-group"]'), key = g.dataset.key; g.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); g.click();
    return { n, key, after: document.querySelectorAll('#sResults .cell').length, busy: document.querySelector('#sResults').getAttribute('aria-busy'), exp: document.querySelector('[data-act="s-group"]').getAttribute('aria-expanded') }; });
  await settled(page); await page.waitForTimeout(300);
  batch = await ids(); s = await state(); [a, b, one] = await oneGo();
  ok('a group folded while cells are still arriving: the list is drawn again whole, without that group, nothing is added afterwards', first.exp === 'false' && first.busy === null && first.after === batch.length && JSON.stringify(batch) === JSON.stringify(one) && s.grids === 1, JSON.stringify(first) + ' ' + batch.length);
  await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('[data-act="s-group"]').click()); await settled(page);

  // kind changed while pending
  first = await page.evaluate(() => { const q = document.querySelector('#sQ'); q.value = 'plate'; document.querySelector('#formSearch').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    const r = document.querySelector('input[name="skind"][value="fig"]'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); return document.querySelectorAll('#sResults .cell').length; });
  await settled(page);
  s = await state(); batch = await ids();
  const kinds = await page.evaluate(() => Array.from(new Set(Array.from(document.querySelectorAll('#sResults .cell')).map(c => c.tagName))).join());
  ok('kind changed while cells are still arriving: only figures in the end, none of the parts', kinds === 'A' && s.grids === 1 && batch.length > 0 && new Set(batch).size === batch.length && s.sum.endsWith('共 ' + batch.length + ' 款'), kinds + ' ' + JSON.stringify(s));

  // a cell opened while the rest is pending, then back
  await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page); await page.waitForTimeout(400);
  first = await page.evaluate(() => { const q = document.querySelector('#sQ'); q.value = 'clone'; document.querySelector('#formSearch').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    const c = document.querySelectorAll('#sResults .cell')[7]; c.focus(); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); c.click(); return { id: c.dataset.id, n: document.querySelectorAll('#sResults .cell').length, busy: document.querySelector('#sResults').getAttribute('aria-busy') }; });
  await shown(page, 'scan'); await page.waitForSelector('#results .card'); await page.waitForTimeout(500);
  const card = await page.evaluate(() => ({ hash: location.hash, back: (document.querySelector('[data-act="row-back"]') || {}).textContent }));
  await page.goBack(); await shown(page, 'search'); await settled(page);
  s = await state(); batch = await ids();
  const foc2 = await page.evaluate(() => document.activeElement && document.activeElement.dataset.id); [a, b, one] = await oneGo();
  ok('a cell opened while the rest was arriving: the card opens, and back on the list every cell is there once', first.busy === 'true' && first.n > 40 && first.n <= 60 && card.hash === '#find=' + first.id && card.back === '回到搜尋' && batch.length === Math.min(500, one.length) && JSON.stringify(batch) === JSON.stringify(one) && new Set(batch).size === batch.length, JSON.stringify([first, card, batch.length, one.length]));
  ok('… and the focus is back on that cell', foc2 === first.id, foc2 + ' / ' + first.id);

  // tab away while pending and come back
  first = await page.evaluate(() => { const q = document.querySelector('#sQ'); q.value = 'trooper'; document.querySelector('#formSearch').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    const n = document.querySelectorAll('#sResults .cell').length; location.hash = '#stats'; return n; });
  await shown(page, 'stats'); await page.waitForTimeout(300);
  await page.evaluate(() => { location.hash = '#search'; }); await shown(page, 'search'); await settled(page);
  batch = await ids(); [a, b, one] = await oneGo();
  ok('another tab and back while cells were arriving: the list is whole, each cell once', first > 40 && first <= 60 && batch.length === one.length && JSON.stringify(batch) === JSON.stringify(one) && new Set(batch).size === batch.length, first + ' ' + batch.length + ' ' + one.length);

  // typing goes on while batches are drawn: the box keeps every key
  await page.click('.skind:has(input[value="part"])'); await settled(page); await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page);
  await page.focus('#sQ'); await page.keyboard.type('technic beam 1 x 5 thick', { delay: 60 });
  await settled(page); await page.waitForTimeout(400); await settled(page);
  s = await state(); batch = await ids(); [a, b, one] = await oneGo();
  ok('typing at speed while batches are drawn: the box has every key and the list is the one for the whole text', await page.inputValue('#sQ') === 'technic beam 1 x 5 thick' && JSON.stringify(batch) === JSON.stringify(one) && batch.length > 0 && s.busy === null, await page.inputValue('#sQ') + ' ' + batch.length + ' ' + s.sum);
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  finish('t21');
  await browser.close();
})();
