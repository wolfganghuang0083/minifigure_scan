// 目錄 ⇄ 收藏 (only what is in the collection), badges, parts-progress sorts, grid and list, group folding, 顯示更多 to the end
const { BASE, open, shot, ok, settled, finish } = require('./h.js');
const ref = require('./ref.js');
(async () => {
  const { browser, page, ctl, ctx } = await open();
  await ctx.addInitScript(() => {
    if (localStorage.getItem('mfs.collection')) return;
    const row = (type, id, qty, name) => ({ id, type, name: name || id, qty, cond: 'U' });
    localStorage.setItem('mfs.collection', JSON.stringify([row('fig', 'sw0585', 2), row('fig', 'SW0001A', 1), row('fig', 'st3', 3), row('set', '75810', 1), row('set', '42233-0', 4), row('part', '3001', 5), row('part', '3626cpb0001', 1), row('gear', 'sw0585', 9)]));
    localStorage.setItem('mfs.build', JSON.stringify({ sw0585: { '3626cpr1149|0': 1, '970c00|15': 1, '973pr1389c01|15': 1 }, st003: { 'a|1': 1 }, zzz999: { 'a|1': 5 } }));
  });
  await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
  const F = ref.load('fig'), S = ref.load('set'), P = ref.load('part'), N = n => n.toLocaleString('zh-TW');
  const tap = async sel => { await page.waitForTimeout(400); await page.click(sel); await settled(page); };
  const cells = () => page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).map(c => ({ id: c.dataset.id, own: (c.querySelector('.own') || {}).textContent || '', label: c.getAttribute('aria-label') || '', title: c.getAttribute('title') || '', text: c.innerText.replace(/\s+/g, ' ').trim(), tag: c.tagName, href: c.getAttribute('href') || '', act: c.dataset.act || '' })));
  const sum = () => page.evaluate(() => __sum());
  // owned
  const scope = () => page.evaluate(() => { const b = document.querySelector('[data-act="s-scope"]'); return b.textContent.replace(/\s+/g, '') + '/' + b.getAttribute('aria-pressed') + '/' + b.title + '/' + b.tagName + '/' + !!b.closest('#formSearch') + '/' + !!b.querySelector('svg[aria-hidden="true"]'); });
  ok('scope button at rest: 目錄, not pressed, inside the pill, with the swap icon', await scope() === '目錄/false/現在列的是整份目錄，按一下只列收藏裡有的/BUTTON/true/true', await scope());
  ok('the 只看收藏 checkbox is gone', await page.evaluate(() => !document.querySelector('#sOwned') && !/只看收藏/.test(document.querySelector('#view-search').textContent)));
  await tap('[data-act="s-scope"]');
  ok('scope button pressed: 收藏, aria-pressed, focus stays on it', await scope() === '收藏/true/現在只列收藏裡有的，按一下改回整份目錄/BUTTON/true/true' && await page.evaluate(() => document.activeElement.dataset.act === 's-scope'), await scope());
  let c = await cells();
  ok('收藏: the three figures in the collection, whatever spelling they were saved with', c.map(x => x.id).sort().join() === 'st003,sw0001a,sw0585' && await sum() === '1 款，共 3 款', c.map(x => x.id).join() + ' ' + await sum());
  ok('quantity badge on the picture corner', c.find(x => x.id === 'sw0585').own === '2' && c.find(x => x.id === 'st003').own === '3' && c.find(x => x.id === 'sw0001a').own === '1', c.map(x => x.id + ':' + x.own).join());
  ok('grid cell: accessible name has number, name, year and the quantity', /^sw0585 Stormtrooper.*，2\d\d\d 年，收藏裡有 2 個$/.test(c.find(x => x.id === 'sw0585').label), c.find(x => x.id === 'sw0585').label);
  ok('grid cell: the same words are its title; nothing but the picture and the badge is visible', c.every(x => x.title === x.label && x.title) && c.find(x => x.id === 'sw0585').text === '2' && await page.evaluate(() => !document.querySelector('#sResults .cell .no')), c.map(x => x.text).join('|'));
  ok('grid cell for a figure is a link to its card', c.every(x => x.tag === 'A' && x.href === '#find=' + x.id), c.map(x => x.tag + x.href).join());
  await shot(page, 't14-owned');
  await tap('.skind:has(input[value="set"])');
  ok('目錄 ⇄ 收藏 is shared by the three kinds, like the text (sets come up already narrowed)', await page.getAttribute('[data-act="s-scope"]', 'aria-pressed') === 'true' && await sum() === '1 款，共 2 款', await sum());
  c = await cells();
  ok('sets in the collection: short number and the other number both count', c.map(x => x.id).sort().join() === '42233-1,75810-1' && c.find(x => x.id === '42233-1').own === '4', c.map(x => x.id + ':' + x.own).join());
  await tap('.skind:has(input[value="part"])'); c = await cells();
  ok('parts in the collection', c.map(x => x.id).join() === '3001' && c[0].own === '5' && c[0].tag === 'BUTTON' && c[0].act === 's-part', JSON.stringify(c));
  ok('part cell: accessible name has number, name and years', /^3001 Brick 2 x 4，\d{4}–\d{4}，收藏裡有 5 個$/.test(c[0].label), c[0].label);
  // have / ratio sorts
  await tap('.skind:has(input[value="fig"])'); await tap('[data-act="s-scope"]');
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'have'); await settled(page);
  c = await cells();
  const np = id => F.find(r => r.key === id).np;
  ok('已有零件數: figures with ticked parts first, most first', c[0].id === 'sw0585' && c[1].id === 'st003' && await page.getAttribute('[data-act="s-dir"]', 'aria-label') === '由多到少', c.slice(0, 3).map(x => x.id).join());
  await tap('[data-act="s-view"]'); c = await cells();
  ok('list: the count the sort is about (已有 3／' + np('sw0585') + ')', c[0].text.indexOf('已有 ' + Math.min(3, np('sw0585')) + '／' + np('sw0585')) >= 0 && c[1].text.indexOf('已有 1／' + np('st003')) >= 0 && /已有 0／/.test(c[2].text), c.slice(0, 3).map(x => x.text).join(' | '));
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'ratio'); await settled(page); c = await cells();
  const ra = Math.min(3, np('sw0585')) / np('sw0585'), rb = 1 / np('st003');
  ok('已有零件比例: highest share first, shown as a percentage', c[0].id === (ra >= rb ? 'sw0585' : 'st003') && /已有 \d+%/.test(c[0].text) && /已有 0%/.test(c[2].text), c.slice(0, 3).map(x => x.text).join(' | '));
  await tap('[data-act="s-dir"]'); c = await cells();
  ok('已有零件比例 the other way: nothing ticked comes first', /已有 0%/.test(c[0].text) && await page.getAttribute('[data-act="s-dir"]', 'aria-label') === '由少到多', c[0].text);
  // list content per sort
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'year'); await settled(page); c = await cells();
  const r0 = F[0];
  ok('list row: name, number, year・theme and the part count; no aria-label needed', c[0].text === (r0.name + ' ' + r0.id + '・' + r0.year + '・' + r0.theme + ' ' + r0.np + ' 個零件').replace(/\s+/g, ' ') && c[0].label === '', c[0].text);
  await shot(page, 't14-list');
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'ns'); await settled(page); c = await cells();
  ok('list row with sort 出現套組數 shows the number of sets', /\d+ 個套組$/.test(c[0].text), c[0].text);
  await tap('.skind:has(input[value="part"])'); c = await cells();
  const p0 = P[0];
  ok('part list row: name, number, category, years, colours, sets', c[0].text === (p0.name + ' ' + p0.id + '・' + p0.cat + '・' + (p0.y1 > p0.year ? p0.year + '–' + p0.y1 : p0.year) + '・' + p0.nc + ' 色 ' + N(p0.ns) + ' 個套組').replace(/\s+/g, ' '), c[0].text);
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'nc'); await settled(page); c = await cells();
  ok('part list row with sort 顏色數 shows the colours', /80 色$/.test(c[0].text) && c[0].id === '3001', c[0].text);
  await shot(page, 't14-part-list');
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'year'); await settled(page);
  await tap('.skind:has(input[value="set"])'); await page.waitForTimeout(400); await page.selectOption('#sSort', 'nf'); await settled(page); c = await cells();
  ok('set list row with sort 人偶數 shows the number of figures', /\d+ 款人偶$/.test(c[0].text), c[0].text);
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'year'); await settled(page);
  await tap('[data-act="s-view"]');
  const see = () => page.evaluate(() => { const b = document.querySelector('[data-act="s-view"]'); return b.getAttribute('aria-label') + '/' + b.textContent.trim() + '/' + b.querySelectorAll('svg path, svg rect').length + '/' + document.querySelector('.sgrid').classList.contains('list'); });
  ok('view button while the grid is on: list icon, the label says what pressing does', await see() === '改用清單顯示//1/false', await see());
  await tap('[data-act="s-view"]');
  ok('view button while the list is on: grid icon', await see() === '改用格狀顯示//4/true', await see());
  await tap('[data-act="s-view"]');
  // groups: theme sort, folding
  await tap('.skind:has(input[value="fig"])');
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'theme'); await settled(page);
  let g = await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .sg button')).map(b => b.querySelector('.nm').textContent + '|' + b.querySelector('.n').textContent + '|' + b.getAttribute('aria-expanded')));
  const tops = Array.from(new Set(ref.sorted(F, 'theme', false).map(r => r.top)));
  ok('sort 主題: groups are top-level themes; the first header carries the list total, the others their own', g[0] === tops[0] + '|前 500 筆，共 16,868 款|true' && g[1] === tops[1] + '|' + F.filter(r => r.top === tops[1]).length + ' 款|true', g.slice(0, 3).join(' / '));
  const before = (await cells()).length;
  await tap('#sResults .sg button >> nth=1');
  g = await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .sg button')).map(b => b.querySelector('.nm').textContent + '|' + b.getAttribute('aria-expanded')));
  c = await cells();
  const second = F.filter(r => r.top === tops[1]).map(r => r.key);
  ok('folding a group: header stays (aria-expanded false), its rows go, later groups fill the 500', g[1] === tops[1] + '|false' && !c.some(x => second.indexOf(x.id) >= 0) && c.length === 500 && before === 500, g.slice(0, 3).join(' / ') + ' ' + c.length);
  ok('folding: focus stays on the header button', await page.evaluate(() => document.activeElement.dataset.act === 's-group' && document.activeElement.getAttribute('aria-expanded') === 'false'));
  ok('folding: the note says 列出 (what is listed is no longer the first 500)', /^列出 500 筆，共 16,868 款$/.test(await sum()), await sum());
  // double tap on a header folds once
  await page.waitForTimeout(400);
  const hb = await page.locator('#sResults .sg button >> nth=0').boundingBox();
  await page.touchscreen.tap(hb.x + 40, hb.y + 20); await page.touchscreen.tap(hb.x + 40, hb.y + 20); await settled(page);
  g = await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .sg button')).slice(0, 2).map(b => b.getAttribute('aria-expanded')));
  ok('double tap on a group header folds it once', g.join() === 'false,false', g.join());
  await tap('#sResults .sg button >> nth=0'); await tap('#sResults .sg button >> nth=1');
  ok('unfolding brings the rows back', (await cells()).slice(0, 5).map(x => x.id).join() === ref.sorted(F, 'theme', false).slice(0, 5).map(r => r.key).join());
  // 顯示更多 down to the end (default order, lazy loading file by file)
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'year'); await settled(page);
  let clicks = 0, worst = 0;
  for (;;) {
    const b = await page.evaluate(() => { const x = document.querySelector('#sResults [data-act="s-page"]'); return x ? { txt: x.textContent, n: document.querySelectorAll('#sResults .cell').length } : null; });
    if (!b) break;
    const want = '顯示更多（還有 ' + N(F.length - b.n) + ' 款）';
    if (b.txt !== want) { ok('顯示更多 label at ' + b.n, false, b.txt + ' want ' + want); break; }
    await page.waitForTimeout(360);
    // the first press is a real tap; the rest go through the DOM (the harness is slow at tapping in a very long page)
    if (!clicks) await page.click('#sResults [data-act="s-page"]');
    else worst = Math.max(worst, await page.evaluate(() => { const t = performance.now(); document.querySelector('#sResults [data-act="s-page"]').click(); return Math.round(performance.now() - t); }));
    await settled(page);
    clicks++;
    if (clicks === 1) {
      ok('顯示更多: 500 more, earlier cells untouched, focus on the first new cell', await page.evaluate(() => { const c = document.querySelectorAll('#sResults .cell'); return c.length === 1000 && document.activeElement === c[500]; }));
      ok('顯示更多: summary follows', await sum() === '前 1,000 筆，共 16,868 款', await sum());
    }
    if (clicks > 60) break;
  }
  const end = await page.evaluate(() => ({ n: document.querySelectorAll('#sResults .cell').length, groups: Array.from(document.querySelectorAll('#sResults .sg .nm')).map(e => e.textContent), lastN: Array.from(document.querySelectorAll('#sResults .sg .n')).pop().textContent, foot: document.querySelector('.sfoot').innerText.replace(/\s+/g, ' '), ids: Array.from(document.querySelectorAll('#sResults .cell')).map(c => c.dataset.id) }));
  ok('顯示更多 to the end: every figure drawn once, in the reference order', end.n === F.length && end.ids.join() === F.map(r => r.key).join(), end.n + ' clicks ' + clicks);
  ok('the last group is 年份不明 with the rows that have no year', end.groups[end.groups.length - 1] === '年份不明' && end.lastN === ref.ix.fig.none + ' 款' && end.groups[0] === '2026' && end.groups.length === ref.ix.fig.years.length + 1, end.groups.slice(-2).join() + ' ' + end.lastN);
  ok('at the end: no button, the note is the number of the first year and the total, source note', !/顯示更多/.test(end.foot) && /Rebrickable/.test(end.foot) && await sum() === '1,050 款，共 16,868 款', end.foot + ' | ' + await sum());
  ok('every list file of figures was read exactly once', ctl.hits.filter(h => /^fig-/.test(h)).length === ref.ix.fig.files.length && new Set(ctl.hits.filter(h => /^fig-/.test(h))).size === ref.ix.fig.files.length, ctl.hits.filter(h => /^fig-/.test(h)).length);
  console.log('paging clicks', clicks, 'slowest press handler ms', worst);
  ok('no sideways scroll with 16,868 cells', await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  finish('t14');
  await browser.close();
})();
