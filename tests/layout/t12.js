// year handles: arrow keys, mouse, touch, crossing attempts
const { BASE, open, shot, ok, settled, finish } = require('./h.js');
const ref = require('./ref.js');
(async () => {
  const { browser, page, ctl, ctx } = await open();
  await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
  const F = ref.load('fig'), P = ref.load('part');
  const st = () => page.evaluate(() => ({ lbl: document.querySelector('#sYears').textContent, a: document.querySelector('#sY0').value, b: document.querySelector('#sY1').value, ta: document.querySelector('#sY0').getAttribute('aria-valuetext'), tb: document.querySelector('#sY1').getAttribute('aria-valuetext'), sum: __sum(), on: document.querySelectorAll('#sHist i.on').length, bars: document.querySelectorAll('#sHist i').length, head: document.querySelector('#sYLbl').textContent, lblH: Math.round(document.querySelector('#sYears').getBoundingClientRect().height), boxY: Math.round(document.querySelector('#sResults').getBoundingClientRect().top + scrollY), groups: Array.from(document.querySelectorAll('#sResults .sg .nm')).map(e => e.textContent) }));
  const count = (rows, a, b) => rows.filter(r => r.year >= a && r.year <= b).length;
  const N = n => n.toLocaleString('zh-TW');
  const xOf = async y => page.evaluate(y => { const r = document.querySelector('#sRange').getBoundingClientRect(), el = document.querySelector('#sY0'); return { x: r.left + 12 + (y - el.min) / (el.max - el.min) * (r.width - 24), y: r.top + r.height - 11 }; }, y);
  let s = await st(); const rest = s;
  ok('start: whole range, every bar lit, no years text but its line is there', s.lbl === '' && s.lblH >= 12 && s.a === '1975' && s.b === '2026' && s.on === s.bars && s.bars === 52 && s.head === '年份', JSON.stringify(s));
  ok('labels and value text', await page.getAttribute('#sY0', 'aria-label') === '最早年份' && await page.getAttribute('#sY1', 'aria-label') === '最晚年份' && s.ta === '1975 年' && s.tb === '2026 年', s.ta + ' ' + s.tb);
  // arrow keys
  await page.focus('#sY0');
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  s = await st();
  ok('arrow keys move the first handle; the label follows at once', s.lbl === '1980–2026' && s.a === '1980' && s.ta === '1980 年' && s.on === 47, JSON.stringify(s));
  await page.waitForTimeout(350); await settled(page); s = await st();
  ok('arrow keys: the list is filtered after a pause; rows without a year are left out; the years text appearing moved nothing', s.sum.endsWith('共 ' + N(count(F, 1980, 2026)) + ' 款') && s.boxY === rest.boxY, s.sum + ' want ' + count(F, 1980, 2026));
  ok('arrow keys: focus stays on the handle', await page.evaluate(() => document.activeElement.id) === 'sY0');
  await page.focus('#sY1');
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(350); await settled(page); s = await st();
  ok('arrow keys move the second handle', s.lbl === '1980–2023' && s.b === '2023' && s.tb === '2023 年' && s.sum.endsWith('共 ' + N(count(F, 1980, 2023)) + ' 款'), JSON.stringify(s));
  // crossing by keyboard
  await page.keyboard.press('Home');
  await page.waitForTimeout(350); await settled(page); s = await st();
  ok('keyboard: the second handle cannot pass the first (Home stops at it)', s.a === '1980' && s.b === '1980' && s.lbl === '1980' && s.sum.endsWith('共 ' + N(count(F, 1980, 1980)) + ' 款'), JSON.stringify(s));
  await page.focus('#sY0'); await page.keyboard.press('End');
  await page.waitForTimeout(350); await settled(page); s = await st();
  ok('keyboard: the first handle cannot pass the second (End stops at it)', s.a === '1980' && s.b === '1980', JSON.stringify(s));
  await page.focus('#sY1'); await page.keyboard.press('End'); await page.focus('#sY0'); await page.keyboard.press('Home');
  await page.waitForTimeout(350); await settled(page); s = await st();
  ok('back to the whole range: rows without a year are back, the years text is gone', s.lbl === '' && /16,868/.test(s.sum) && s.boxY === rest.boxY, JSON.stringify(s));
  // mouse drag (a fine pointer in the same touch context still sends mouse pointer events)
  let p = await xOf(2026), q = await xOf(2000);
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move((p.x + q.x) / 2, p.y, { steps: 4 });
  const live = await st();
  await page.mouse.move(q.x, q.y, { steps: 4 }); await page.mouse.up();
  await settled(page); s = await st();
  ok('mouse: dragging the right handle; label follows while dragging, list after release', live.b !== '2026' && /16,868/.test(live.sum) && s.lbl === '1975–2000' && s.sum.endsWith('共 ' + N(count(F, 1975, 2000)) + ' 款'), live.lbl + ' ' + live.sum + ' -> ' + s.lbl + ' ' + s.sum);
  // crossing by mouse: drag the left handle far past the right one
  p = await xOf(1975); q = await xOf(2020);
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(q.x, q.y, { steps: 6 }); await page.mouse.up();
  await settled(page); s = await st();
  ok('mouse: the left handle stops at the right one', s.a === '2000' && s.b === '2000' && s.lbl === '2000', JSON.stringify(s));
  // both at the same place: direction decides which one moves
  p = await xOf(2000); q = await xOf(2010);
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(q.x, q.y, { steps: 6 }); await page.mouse.up();
  await settled(page); s = await st();
  ok('handles on top of each other: dragging right moves the later one', s.a === '2000' && s.b === '2010', JSON.stringify(s));
  await page.focus('#sY1'); for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(350); await settled(page);
  p = await xOf(2000); q = await xOf(1990);
  await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(q.x, q.y, { steps: 6 }); await page.mouse.up();
  await settled(page); s = await st();
  ok('handles on top of each other: dragging left moves the earlier one', s.a === '1990' && s.b === '2000', JSON.stringify(s));
  // click on the track moves the nearer handle
  p = await xOf(2015);
  await page.mouse.click(p.x, p.y); await settled(page); s = await st();
  ok('a click on the track moves the nearer handle there', s.a === '1990' && s.b === '2015', JSON.stringify(s));
  // touch drag through CDP
  const cdp = await ctx.newCDPSession(page);
  const touch = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  p = await xOf(1990); q = await xOf(2005);
  await touch('touchStart', p.x, p.y);
  for (let i = 1; i <= 6; i++) await touch('touchMove', p.x + (q.x - p.x) * i / 6, p.y);
  const tl = await st();
  await touch('touchEnd');
  await settled(page); s = await st();
  ok('touch: dragging the left handle (label follows while dragging)', tl.a !== '1990' && s.lbl === '2005–2015' && s.sum.endsWith('共 ' + N(count(F, 2005, 2015)) + ' 款'), tl.lbl + ' -> ' + s.lbl + ' ' + s.sum);
  p = await xOf(2015); q = await xOf(1980);
  await touch('touchStart', p.x, p.y);
  for (let i = 1; i <= 6; i++) await touch('touchMove', p.x + (q.x - p.x) * i / 6, p.y);
  await touch('touchEnd');
  await settled(page); s = await st();
  ok('touch: the right handle stops at the left one', s.a === '2005' && s.b === '2005' && s.sum.endsWith('共 ' + N(count(F, 2005, 2005)) + ' 款'), JSON.stringify(s));
  // a tap (touch) on the track
  p = await xOf(2020);
  await page.touchscreen.tap(p.x, p.y); await settled(page); s = await st();
  ok('touch: a tap right of both handles moves the later one', s.a === '2005' && s.b === '2020', JSON.stringify(s));
  await shot(page, 't12-years');
  ok('groups are the years in range, newest first', s.groups[0] === '2020' && s.groups.every(g => +g >= 2005 && +g <= 2020), s.groups.join());
  // per kind
  await page.waitForTimeout(400); await page.click('.skind:has(input[value="part"])'); await settled(page); s = await st();
  ok('parts keep their own range; the group label (for screen readers) says first year', s.lbl === '' && s.a === '1949' && s.b === '2027' && s.head === '首次出現年份' && /62,264/.test(s.sum), JSON.stringify(s));
  await page.focus('#sY0'); await page.keyboard.press('End'); await page.waitForTimeout(350); await settled(page); s = await st();
  ok('parts: narrowed to the last year uses the first year of each part', s.lbl === '2027' && s.sum.endsWith('共 ' + N(count(P, 2027, 2027)) + ' 款'), JSON.stringify(s));
  await page.waitForTimeout(400); await page.click('.skind:has(input[value="fig"])'); await settled(page); s = await st();
  ok('back on figures the earlier range is still there', s.lbl === '2005–2020', s.lbl);
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  finish('t12');
  await browser.close();
})();
