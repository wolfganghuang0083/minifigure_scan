// double taps on everything that redraws
const { BASE, open, shot, ok, settled, shown, finish } = require('./h.js');
(async () => {
  const { browser, page, ctl } = await open();
  await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
  const dbl = async sel => { await page.waitForTimeout(450); const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox(); const x = b.x + Math.min(b.width / 2, 30), y = b.y + b.height / 2; await page.touchscreen.tap(x, y); await page.touchscreen.tap(x, y); await page.waitForTimeout(120); await settled(page); };
  const dirLbl = () => page.getAttribute('[data-act="s-dir"]', 'aria-label');
  const first = () => page.evaluate(() => (document.querySelector('#sResults .cell') || { dataset: {} }).dataset.id);
  await dbl('[data-act="s-dir"]');
  ok('double tap on the direction button flips once', await dirLbl() === '由舊到新' && await first() === 'old001', await dirLbl() + ' ' + await first());
  await dbl('[data-act="s-dir"]');
  ok('…and once back', await dirLbl() === '由新到舊');
  await dbl('[data-act="s-view"]');
  ok('double tap on the view button switches once', await page.getAttribute('[data-act="s-view"]', 'aria-label') === '改用格狀顯示' && await page.evaluate(() => document.querySelector('.sgrid').classList.contains('list')));
  await dbl('[data-act="s-view"]');
  ok('…and once back', await page.getAttribute('[data-act="s-view"]', 'aria-label') === '改用清單顯示' && await page.evaluate(() => !document.querySelector('.sgrid').classList.contains('list')));
  await dbl('[data-act="s-scope"]');
  ok('double tap on 目錄 ⇄ 收藏 switches it once', await page.getAttribute('[data-act="s-scope"]', 'aria-pressed') === 'true' && /找不到符合的人偶/.test(await page.textContent('#sResults')));
  // with only the collection chosen the empty list offers the whole catalogue instead of 清除篩選
  await dbl('#sResults [data-act="s-scope"]');
  ok('double tap on 看整個目錄 in the empty state switches once and opens nothing', await page.getAttribute('[data-act="s-scope"]', 'aria-pressed') === 'false' && /16,868/.test(await page.evaluate(() => __sum())) && /#search$/.test(page.url()), page.url());
  await dbl('[data-act="s-scope"]'); await page.fill('#sQ', 'zz9 not there'); await page.press('#sQ', 'Enter'); await settled(page);
  await dbl('#sResults [data-act="s-clear"]');
  ok('double tap on 清除篩選 in the empty state clears once and opens nothing', !(await page.getAttribute('[data-act="s-scope"]', 'aria-pressed') === 'true') && /16,868/.test(await page.evaluate(() => __sum())) && /#search$/.test(page.url()) && !(await page.evaluate(() => !!document.querySelector('dialog[open]'))), page.url());
  await dbl('[data-act="s-filters"]');
  ok('double tap on 篩選 folds once', await page.getAttribute('[data-act="s-filters"]', 'aria-expanded') === 'false' && await page.evaluate(() => document.querySelector('#sFilters').hidden && /#search$/.test(location.hash)));
  await dbl('[data-act="s-filters"]');
  ok('…and unfolds once', await page.getAttribute('[data-act="s-filters"]', 'aria-expanded') === 'true' && await page.evaluate(() => !document.querySelector('#sFilters').hidden));
  await dbl('.skind:has(input[value="set"])');
  ok('double tap on a kind switches once', await page.evaluate(() => document.querySelector('input[name="skind"]:checked').value) === 'set' && /23,242/.test(await page.evaluate(() => __sum())));
  await dbl('.skind:has(input[value="fig"])');
  // 顯示更多: the second tap would land on a cell that moved under the finger
  await dbl('#sResults [data-act="s-page"]');
  ok('double tap on 顯示更多 adds 500 once and does not open the cell that moved under the finger', await page.evaluate(() => document.querySelectorAll('#sResults .cell').length) === 1000 && /#search$/.test(page.url()), page.url());
  // a cell: the second tap must not press anything on the card
  await page.evaluate(() => scrollTo(0, 0));
  await dbl('#sResults .cell >> nth=1');
  await shown(page, 'scan'); await page.waitForSelector('#resHead');
  const id = await page.evaluate(() => location.hash);
  await page.waitForTimeout(500);
  ok('double tap on a cell opens that card and presses nothing on it', /^#find=/.test(id) && await page.evaluate(() => location.hash) === id && !(await page.evaluate(() => !!document.querySelector('dialog[open]'))) && await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection') || '[]').length) === 0, id);
  await page.waitForFunction(() => document.querySelector('[data-act="row-back"]'));
  await dbl('[data-act="row-back"]');
  await shown(page, 'search');
  await page.waitForTimeout(400);
  ok('double tap on 回到搜尋 goes back once and opens nothing', await page.evaluate(() => location.hash) === '#search' && !(await page.evaluate(() => !!document.querySelector('dialog[open]'))), await page.evaluate(() => location.hash));
  // parts: double tap on a cell opens the window once; double tap on a colour; on close
  await dbl('.skind:has(input[value="part"])');
  await page.fill('#sQ', '3001'); await page.press('#sQ', 'Enter'); await settled(page);
  await dbl('#sResults .cell[data-id="3001"]');
  ok('double tap on a part opens its window (and does not press what is in it)', await page.evaluate(() => document.querySelector('#dlgPart').open && document.querySelector('[data-act="part-color"][aria-pressed="true"]').dataset.i === '0'));
  await dbl('#dlgPart [data-act="close-dlg"]');
  ok('double tap on 關閉 closes and presses nothing underneath', !(await page.evaluate(() => !!document.querySelector('dialog[open]'))) && /#search$/.test(page.url()));
  // more window
  await dbl('#sColors [data-act="s-more"]');
  ok('double tap on 更多… opens the window and ticks nothing', await page.evaluate(() => document.querySelector('#dlgPick').open && document.querySelectorAll('#pickList input:checked').length === 0));
  await dbl('#dlgPick .dlg-foot [data-act="close-dlg"]');
  ok('double tap on 完成 closes it', !(await page.evaluate(() => !!document.querySelector('dialog[open]'))));
  // sort select by keyboard and a quick tap after it
  await page.waitForTimeout(400);
  await page.selectOption('#sSort', 'name');
  const c0 = await page.locator('#sResults .cell').first().boundingBox();
  await page.touchscreen.tap(c0.x + 20, c0.y + 20); await page.waitForTimeout(200);
  ok('a tap right after changing the sort does not open the cell that just appeared', !(await page.evaluate(() => !!document.querySelector('dialog[open]'))));
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  finish('t18');
  await browser.close();
})();
