// a file that never arrives: the page gives up after its 12 s limit and offers 再試一次
const { BASE, open, ok, settled, finish } = require('./h.js');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { browser, page, ctl } = await open({});
  let hold = true;
  await page.route('**/data/browse/index.json', async route => { if (hold) await sleep(14000); try { await route.continue(); } catch (e) {} });
  const t0 = Date.now();
  await page.goto(BASE + '#search');
  await page.waitForTimeout(1000);
  ok('index on its way: the page says it is reading, no 再試一次 yet', await page.evaluate(() => document.querySelector('#sStatus').textContent === '讀取目錄資料…' && document.querySelector('.smsg [data-act="s-retry"]').hidden));
  await page.waitForFunction(() => !document.querySelector('.smsg [data-act="s-retry"]').hidden, null, { timeout: 16000, polling: 100 });
  const dt = Date.now() - t0;
  ok('index not there after 12 s: counted as not read, with 再試一次', dt > 11500 && dt < 13800 && await page.evaluate(() => document.querySelector('#sStatus').textContent === '讀不到搜尋用的目錄資料，可能是網路不穩。'), dt + ' ms');
  hold = false;
  await page.click('.smsg [data-act="s-retry"]'); await settled(page); await page.waitForSelector('#sResults .cell');
  ok('再試一次 reads it', await page.evaluate(() => document.querySelectorAll('#sResults .cell').length === 500 && document.querySelector('#sStatus').textContent === ''));

  // a list that never arrives (the next year's, asked for by 顯示更多)
  let holdList = true;
  await page.route('**/data/browse/fig-2025.json', async route => { if (holdList) await sleep(14000); try { await route.continue(); } catch (e) {} });
  await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('[data-act="s-page"]').click());      // 1,000: still all from 2026
  await page.waitForFunction(() => document.querySelectorAll('#sResults .cell').length === 1000, null, { timeout: 8000, polling: 100 });
  await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelector('[data-act="s-page"]').click());      // 1,500: the rest of 2026 and the 2025 list
  const t1 = Date.now();
  await page.waitForTimeout(1000);
  const mid = await page.evaluate(() => ({ st: document.querySelector('#sStatus').textContent, foot: document.querySelector('#sResults .sfoot').textContent, n: document.querySelectorAll('#sResults .cell').length, retry: document.querySelector('.smsg [data-act="s-retry"]').hidden, room: document.querySelector('.smsg').offsetHeight }));
  ok('list on its way: what was read stays, the page says it is reading more', mid.st === '讀取目錄資料…' && mid.room === 0 && /讀取更多…/.test(mid.foot) && mid.n === 1050 && mid.retry, JSON.stringify(mid));
  await page.waitForFunction(() => !document.querySelector('.smsg [data-act="s-retry"]').hidden, null, { timeout: 16000, polling: 100 });
  const dt2 = Date.now() - t1;
  const late = await page.evaluate(() => ({ st: document.querySelector('#sStatus').textContent, foot: document.querySelector('#sResults .sfoot').textContent, n: document.querySelectorAll('#sResults .cell').length, btn: !!document.querySelector('#sResults .sfoot [data-act="s-retry"]') }));
  ok('list not there after 12 s: counted as not read, the page says the list may be incomplete, 再試一次 above and below', dt2 > 11500 && dt2 < 13800 && late.st === '有一部分目錄資料沒讀到，下面列的可能不完整。' && /中間有幾年的資料沒讀到/.test(late.foot) && late.n === 1500 && late.btn, dt2 + ' ms ' + JSON.stringify(late));
  holdList = false;
  await page.waitForTimeout(400);      // the message above the list has just appeared and pushed the list down: presses inside the list are held for a moment, as after any other shift
  await page.evaluate(() => document.querySelector('#sResults .sfoot [data-act="s-retry"]').click()); await settled(page);
  await page.waitForFunction(() => document.querySelectorAll('#sResults .cell').length === 2613, null, { timeout: 8000, polling: 100 });
  ok('再試一次 reads the list: the 1,500 cells and the 1,113 of the lost year, no message left', await page.evaluate(() => document.querySelector('#sStatus').textContent === '' && /前 2,613 筆/.test(__sum())));
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  finish('t22');
  await browser.close();
})();
