// a finger that starts on the year strip but moves up or down is scrolling the page: the years stay as they were
const { BASE, open, ok, settled, finish } = require('./h.js');
(async () => {
  const { browser, page, ctl, ctx } = await open({});
  const cdp = await ctx.newCDPSession(page);
  await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
  const box = await page.evaluate(() => { const r = document.querySelector('#sRange').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  const st = () => page.evaluate(() => ({ years: document.querySelector('#sYears').textContent, y: Math.round(scrollY), sum: __sum(), v0: document.querySelector('#sY0').value, v1: document.querySelector('#sY1').value, said: document.querySelector('#sr').textContent }));
  const before = await st();
  // start in the middle of the strip, go straight up 260 px (the page scrolls down)
  const x = box.x + box.w * 0.5, y0 = box.y + box.h / 2;
  await touch('touchStart', x, y0);
  for (let i = 1; i <= 13; i++) { await touch('touchMove', x + (i % 2), y0 - i * 20); await page.waitForTimeout(16); }
  await touch('touchEnd');
  await page.waitForTimeout(700); await settled(page);
  const after = await st();
  ok('vertical pan that starts on the year strip scrolls the page', after.y > 100, JSON.stringify(after));
  ok('… and leaves the years, the handles and the list as they were (no filter switched on)', after.years === before.years && after.v0 === before.v0 && after.v1 === before.v1 && after.sum === before.sum && after.years === '' && after.said === before.said, JSON.stringify([before, after]));
  // the same finger moving sideways does move a handle
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(300);
  const b2 = await page.evaluate(() => { const r = document.querySelector('#sRange').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  await touch('touchStart', b2.x + 12, b2.y + b2.h - 11);
  for (let i = 1; i <= 10; i++) { await touch('touchMove', b2.x + 12 + i * 12, b2.y + b2.h - 11 + (i % 2)); await page.waitForTimeout(16); }
  await touch('touchEnd');
  await page.waitForTimeout(500); await settled(page);
  const side = await st();
  ok('sideways drag on the left handle moves the earliest year and filters, the page does not scroll', side.years !== before.years && Number(side.v0) > Number(before.v0) && side.v1 === before.v1 && side.y === 0 && /^\d{4}–2026$/.test(side.years) && side.sum !== before.sum, JSON.stringify(side));
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  finish('t23');
  await browser.close();
})();
