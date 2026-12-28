// loading: only the files needed, slow files, a failing file and 再試一次, no data/browse, bad index, junk lists, typing while files arrive
const { BASE, open, shot, ok, settled, shown, finish } = require('./h.js');
const ref = require('./ref.js');
const fs = require('fs');
const REPO = require('./h.js').REPO;
(async () => {
  const F = ref.load('fig'), S = ref.load('set'), N = n => n.toLocaleString('zh-TW');
  const st = page => page.evaluate(() => ({ n: document.querySelectorAll('#sResults .cell').length, sum: __sum(), status: document.querySelector('#sStatus').textContent, retry: !document.querySelector('.smsg [data-act="s-retry"]').hidden, foot: (document.querySelector('.sfoot') || {}).innerText || '', stale: document.querySelector('#sResults').classList.contains('stale'), busy: document.querySelector('#sResults').getAttribute('aria-busy'), form: !document.querySelector('#formSearch').hidden, kinds: !document.querySelector('#sKinds').hidden, tools: !document.querySelector('#sTools').hidden }));
  const tap = async (page, sel) => { await page.waitForTimeout(400); await page.click(sel); };
  let o = await open(); let { browser, page, ctl } = o;
  // 1. only what is needed
  await page.goto(BASE + '#scan'); await page.waitForSelector('#formFind'); await page.waitForTimeout(300);
  ok('nothing under data/browse is read before the search page is opened', ctl.hits.length === 0, ctl.hits.join());
  await tap(page, '.tabbar a[data-tab="search"]'); await shown(page, 'search'); await settled(page); await page.waitForSelector('#sResults .cell');
  ok('first view: the index and the newest list only', ctl.hits.join() === 'index.json,fig-2026.json', ctl.hits.join());
  await tap(page, '#sResults [data-act="s-page"]'); await settled(page);
  ok('顯示更多 inside the same year: no new file', ctl.hits.length === 2 && (await st(page)).n === 1000, ctl.hits.join());
  await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('#sResults [data-act="s-page"]').click()); await page.waitForTimeout(100); await settled(page);
  ok('顯示更多 past that year: the next list is read', ctl.hits.join() === 'index.json,fig-2026.json,fig-2025.json' && (await st(page)).n === 1500, ctl.hits.join());
  // narrower range in the default order reads the list it starts at
  await page.focus('#sY1'); for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(350); await settled(page);
  ok('narrower range, default order: reads from the newest year in range', ctl.hits.slice(3).join() === 'fig-2020.json', ctl.hits.slice(3).join());
  // 2. text: every file in range, four at a time, progress, drawn when all are in; the 0 file only with the whole range
  ctl.hits.length = 0; ctl.browse = n => ({ delay: 250 });
  await page.fill('#sQ', 'yoda'); await page.press('#sQ', 'Enter');
  await page.waitForFunction(() => /讀取目錄資料 \d+／\d+…/.test(document.querySelector('#sStatus').textContent));
  let s = await st(page);
  const seen = new Set();
  for (let i = 0; i < 60; i++) { const t = await page.textContent('#sStatus'); if (t) seen.add(t); if (!/讀取/.test(t)) break; await page.waitForTimeout(40); }
  ok('while reading: progress n／m, the old rows stay (dimmed, aria-busy)', /^讀取目錄資料 \d+／\d+…$/.test(s.status) && s.stale && s.busy === 'true' && s.n > 0, JSON.stringify(s));
  await settled(page); s = await st(page);
  const inRange = ref.ix.fig.files.filter(f => f[0] !== '0' && parseInt(f[0]) <= 2020).length;
  ok('text with a narrowed range: every list in range once, not the no-year list', ctl.hits.length === inRange - 1 && ctl.hits.indexOf('fig-0.json') < 0 && ctl.hits.indexOf('fig-2020.json') < 0 && new Set(ctl.hits).size === ctl.hits.length, ctl.hits.length + ' want ' + (inRange - 1));
  ok('at most four lists are read at the same time', ctl.maxActive === 4, ctl.maxActive);
  ok('progress counted up', seen.size >= 3 && Array.from(seen).some(t => t.indexOf('／' + inRange + '…') > 0), Array.from(seen).join(' '));
  const want = ref.match(F, 'yoda').filter(r => r.year >= 1975 && r.year <= 2020).length;
  ok('drawn when all are in: count as the reference', s.sum.endsWith('共 ' + want + ' 款') && !s.stale && s.busy === null && s.status === '', JSON.stringify(s) + ' want ' + want);
  await page.focus('#sY1'); await page.keyboard.press('End'); await page.waitForTimeout(350); await settled(page);
  ok('whole range again: the remaining lists and the no-year list are read', ctl.hits.indexOf('fig-0.json') >= 0 && ctl.hits.filter(h => /^fig-/.test(h)).length === ref.ix.fig.files.length - 3 && new Set(ctl.hits).size === ctl.hits.length && (await st(page)).sum.endsWith('共 ' + ref.match(F, 'yoda').length + ' 款'), ctl.hits.length);
  ctl.hits.length = 0;
  await page.fill('#sQ', 'vader'); await page.press('#sQ', 'Enter'); await settled(page);
  ok('lists are kept in memory: a new text reads nothing', ctl.hits.length === 0 && (await st(page)).sum.endsWith('共 ' + ref.match(F, 'vader').length + ' 款'), ctl.hits.join());
  await browser.close();

  // 3. slow lists in the default order: rows appear list by list, later lists only add rows below
  o = await open(); browser = o.browser; page = o.page; ctl = o.ctl;
  let release = null; const gate = new Promise(r => { release = r; });
  ctl.browse = n => n === 'set-2026.json' ? { delay: 1500 } : n === 'set-2027.json' ? { delay: 300 } : null;
  await page.goto(BASE + '#search'); await settled(page);
  await tap(page, '.skind:has(input[value="set"])');
  await page.waitForFunction(() => document.querySelector('#sStatus').textContent === '讀取目錄資料…');
  ok('default order, first list on its way: status says reading', true);
  await page.waitForSelector('#sResults .cell');
  s = await st(page);
  const n27 = S.filter(r => r.year === 2027).length;
  ok('rows of the first list show while the next one is still on its way (the end of the list says so; the status line above is for screen readers only and takes no room)', s.n === n27 && /讀取更多/.test(s.foot) && s.status === '讀取目錄資料…' && await page.evaluate(() => document.querySelector('.smsg').offsetHeight) === 0 && s.sum === '前 ' + n27 + ' 筆，共 23,242 款', JSON.stringify(s));
  await page.evaluate(() => { window.__first = document.querySelector('#sResults .cell'); });
  await settled(page); s = await st(page);
  ok('the next list only adds rows below (the first cells are the same elements)', s.n === 500 && await page.evaluate(() => window.__first === document.querySelector('#sResults .cell') && window.__first.isConnected) && s.status === '', JSON.stringify(s));
  ok('announced once the first rows are in', await page.textContent('#sr') === '找到 23,242 款套組', await page.textContent('#sr'));
  await browser.close();

  // 4. a failing list
  o = await open(); browser = o.browser; page = o.page; ctl = o.ctl;
  let fail = true;
  ctl.browse = n => n === 'fig-2019.json' && fail ? { fail: true } : n === 'fig-2025.json' && fail ? { status: 500 } : null;
  await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
  await page.fill('#sQ', 'will byers'); await page.press('#sQ', 'Enter');
  await page.waitForFunction(() => !document.querySelector('.smsg [data-act="s-retry"]').hidden);
  s = await st(page);
  ok('a list that cannot be read: what was read is shown, the page says so and offers 再試一次', s.n === 1 && s.status === '有一部分目錄資料沒讀到，下面列的可能不完整。' && s.retry && !s.stale, JSON.stringify(s));
  await page.waitForTimeout(150);
  ok('…and the count that is announced says it may be incomplete', /找到 1 款人偶。有一部分目錄資料沒讀到/.test(await page.textContent('#sr')), await page.textContent('#sr'));
  await shot(page, 't17-failed');
  ctl.hits.length = 0;
  await tap(page, '.smsg [data-act="s-retry"]'); await page.waitForTimeout(500);
  s = await st(page);
  ok('再試一次 while it still fails: asks again for the failed lists only, same message', ctl.hits.sort().join() === 'fig-2019.json,fig-2025.json' && s.retry && s.n === 1, ctl.hits.join() + JSON.stringify(s));
  fail = false; ctl.hits.length = 0;
  await tap(page, '.smsg [data-act="s-retry"]'); await settled(page); await page.waitForFunction(() => document.querySelector('.smsg [data-act="s-retry"]').hidden);
  s = await st(page);
  ok('再試一次 once it works: both figures, message and button gone', s.n === 2 && s.status === '' && !s.retry && ctl.hits.sort().join() === 'fig-2019.json,fig-2025.json', JSON.stringify(s));
  ok('focus is not lost after 再試一次', await page.evaluate(() => document.activeElement !== document.body));
  await browser.close();

  // 4b. default order: the next list fails
  o = await open(); browser = o.browser; page = o.page; ctl = o.ctl;
  fail = true;
  ctl.browse = n => (n === 'fig-2025.json' || n === 'set-2027.json') && fail ? { fail: true } : null;
  await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
  await tap(page, '#sResults [data-act="s-page"]'); await settled(page);
  await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('#sResults [data-act="s-page"]').click());
  await page.waitForFunction(() => !document.querySelector('.smsg [data-act="s-retry"]').hidden);
  s = await st(page);
  ok('default order, next list fails: rows so far stay, a note and a second 再試一次 at the end of the list', s.n === 1500 && /中間有幾年的資料沒讀到/.test(s.foot) && /再試一次/.test(s.foot) && s.retry && /顯示更多/.test(s.foot), JSON.stringify(s));
  fail = false;
  await page.waitForTimeout(400); await page.evaluate(() => document.querySelector('.sfoot [data-act="s-retry"]').click()); await page.waitForTimeout(100); await settled(page);
  s = await st(page);
  ok('再試一次 at the end of the list continues where it stopped (and the 1,113 of the year that was missing come on top)', s.n === 1500 + 1113 && !s.retry && /顯示更多/.test(s.foot), JSON.stringify(s));
  fail = true;
  await tap(page, '.skind:has(input[value="set"])'); await page.waitForFunction(() => !document.querySelector('.smsg [data-act="s-retry"]').hidden);
  s = await st(page);
  ok('default order, the very first list fails: the years behind it are listed, message, 再試一次 above and below', s.n === 500 && s.retry && /中間有幾年的資料沒讀到/.test(s.foot) && /再試一次/.test(s.foot) && s.status === '有一部分目錄資料沒讀到，下面列的可能不完整。', JSON.stringify(s));
  fail = false;
  await tap(page, '.smsg [data-act="s-retry"]'); await settled(page); await page.waitForSelector('#sResults .cell');
  ok('…and works after 再試一次', (await st(page)).n === 500);
  ok('no page errors (failing lists)', ctl.errors.length === 0, ctl.errors.join(' | '));
  await browser.close();

  // 5. no data/browse on the site
  o = await open(); browser = o.browser; page = o.page; ctl = o.ctl;
  ctl.browse = n => ({ status: 404 });
  await page.goto(BASE + '#search'); await page.waitForFunction(() => /沒有附/.test(document.querySelector('#sStatus').textContent));
  s = await st(page);
  ok('no data/browse (404): the page says the site has no search lists; no box, no kinds, no retry', s.status === '這個網站沒有附搜尋用的目錄資料（data/browse/），這一頁用不了。' && !s.form && !s.kinds && !s.tools && !s.retry && s.n === 0 && ctl.hits.join() === 'index.json', JSON.stringify(s) + ctl.hits.join());
  await shot(page, 't17-none');
  await page.goto(BASE + '#scan'); await shown(page, 'scan'); await page.goto(BASE + '#search'); await shown(page, 'search'); await page.waitForTimeout(200);
  ok('…and it is not asked for again on the next visit', ctl.hits.join() === 'index.json', ctl.hits.join());
  ok('the rest of the page still works (number look-up)', await page.evaluate(() => !!document.querySelector('#formFind')));
  await browser.close();

  // 6. index that is not JSON, then a retry that works
  o = await open(); browser = o.browser; page = o.page; ctl = o.ctl;
  let bad = '<html>oops</html>';
  ctl.browse = n => n === 'index.json' && bad !== null ? { body: bad } : null;
  await page.goto(BASE + '#search'); await page.waitForFunction(() => /讀不到/.test(document.querySelector('#sStatus').textContent));
  s = await st(page);
  ok('index is not JSON: says it could not be read and offers 再試一次', s.status === '讀不到搜尋用的目錄資料，可能是網路不穩。' && s.retry && s.form && !s.tools, JSON.stringify(s));
  for (const b of ['[]', '{"v":2}', '{"v":1}', '{"v":1,"fig":{"files":[["../x",1],["2026; drop",2],[5,5]],"years":"x"},"set":7,"part":null}', 'null', '"x"', '']) {
    bad = b; await tap(page, '.smsg [data-act="s-retry"]'); await page.waitForTimeout(250);
    s = await st(page);
    ok('index ' + JSON.stringify(b).slice(0, 40) + ': treated as unreadable, nothing else is asked for', s.status === '讀不到搜尋用的目錄資料，可能是網路不穩。' && s.retry && ctl.hits.every(h => h === 'index.json'), JSON.stringify(s) + ctl.hits.slice(-2).join());
  }
  bad = null;
  await tap(page, '.smsg [data-act="s-retry"]'); await settled(page); await page.waitForSelector('#sResults .cell');
  ok('再試一次 with a good index: the page works', (await st(page)).n === 500 && (await st(page)).tools);
  ok('no page errors (bad index)', ctl.errors.length === 0, ctl.errors.join(' | '));
  await browser.close();

  // 7. junk in the lists
  o = await open(); browser = o.browser; page = o.page; ctl = o.ctl;
  const real = JSON.parse(fs.readFileSync(REPO + '/data/browse/fig-2026.json', 'utf8'));
  const junk = {
    themes: ['<b>Bold</b> / <i>x</i>', 7, null, 'Star Wars'],
    id: ['ok001', '<script>alert(1)</script>', 'ok002', 'OK003', 'ok001', '', null, 42, 'ok004', '../../etc', 'ok005', 'ok006', 'ok007', 'ok008'],
    name: ['<img src=x onerror="window.__x=1">', 'bad id', '"><script>window.__x=2</script>', 'Upper id', 'duplicate', 'no id', 'null id', 'number id', null, 'path id', { a: 1 }, 'x'.repeat(5000)],
    year: [2026, 2026, '2026', 2026, 2026, 2026, 2026, 2026, 1999, 2026, 2026, 2026, 2026, 'abc'],
    theme: [0, 0, 1, 99, 0, 0, 0, 0, 3, 0, -1, 'x', 0],
    np: [4, 4, -5, 1e12, 4, 4, 4, 4, 'many', 4, null, 4],
    ns: 'not an array',
    img: ['sets/a.jpg', 'x', 'javascript:alert(1)', 'https://evil.example/x.png', '../secret', 5, null, 'sets/b.jpg', 'sets/c.jpg', 'x', 'sets/"onerror="x.jpg', 'sets/d.jpg']
  };
  let mode = 'junk';
  ctl.browse = n => n !== 'fig-2026.json' ? null : mode === 'junk' ? { body: junk } : mode === 'array' ? { body: '[1,2,3]' } : mode === 'noid' ? { body: '{"name":["a"]}' } : mode === 'text' ? { body: 'not json' } : null;
  await page.goto(BASE + '#search'); await page.waitForSelector('#sResults .cell');
  await page.waitForTimeout(300);
  let cells = await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 8).map(c => ({ id: c.dataset.id, href: c.getAttribute('href'), label: c.getAttribute('aria-label'), img: (c.querySelector('img') || {}).src || '' })));
  const head = await page.evaluate(() => document.querySelector('#sResults .sg').textContent);
  ok('junk list: rows with a usable number are kept once (ok001, ok002, ok003, 42, ok005, ok006, ok007); bad numbers, duplicates and a wrong year are dropped', cells.slice(0, 7).map(c => c.id).join() === 'ok001,ok002,ok003,42,ok005,ok006,ok007' && cells[7].id === 'ani015' && head === '2026前 500 筆，共 15,825 款', cells.map(c => c.id).join() + ' ' + head);
  ok('junk list: markup in names is text, nothing runs', await page.evaluate(() => window.__x === undefined && !document.querySelector('#sResults script') && !document.querySelector('#sResults [onerror]') && !document.querySelector('#sResults img[src="x"]')) && cells[0].label === 'ok001 <img src=x onerror="window.__x=1">，2026 年', cells[0].label);
  ok('junk list: a missing name falls back to the number; an object name too; a very long name is cut', cells.find(c => c.id === 'ok005').label === 'ok005 ok005，2026 年' && cells.find(c => c.id === 'ok007').label.length < 260, cells.find(c => c.id === 'ok005').label);
  ok('junk list: catalogue pictures only from valid paths; without one the figure shows the picture of the recognition service', cells.slice(0, 7).every(c => c.img === '' || /^https:\/\/cdn\.rebrickable\.com\/media\/thumbs\/sets\/[a-d]\.jpg\/250x250p\.jpg$/.test(c.img) || c.img === 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/' + c.id + '/0.webp') && /cdn\.rebrickable/.test(cells[0].img) && !/cdn\.rebrickable/.test(cells.find(c => c.id === 'ok002').img), cells.map(c => c.img).join(' '));
  await tap(page, '[data-act="s-view"]'); await page.waitForTimeout(200);
  const rows = await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 7).map(c => c.innerText.replace(/\s+/g, ' ')));
  ok('junk list in list view: theme index out of range is no theme; a number as a theme name is shown as text; markup in a theme is text; counts are clamped', rows[0] === '<img src=x onerror="window.__x=1"> ok001・2026・<b>Bold</b> / <i>x</i> 4 個零件' && /^Upper id OK003・2026 /.test(rows[2]) && /9999999 個零件$/.test(rows[2]) && rows[1] === '"><script>window.__x=2</script> ok002・2026・7', rows.slice(0, 3).join(' | '));
  await page.fill('#sQ', 'ok0'); await page.press('#sQ', 'Enter'); await settled(page);
  ok('junk rows can be searched; sorting them does not throw', (await st(page)).n === 6, (await st(page)).sum);      // ok001 ok002 ok003 ok005 ok006 ok007
  for (const k of ['name', 'id', 'theme', 'np', 'ns', 'have', 'ratio']) { await page.waitForTimeout(380); await page.selectOption('#sSort', k); await settled(page); }
  ok('junk rows: every sort ran', (await st(page)).n === 6 && ctl.errors.length === 0, ctl.errors.join());
  await browser.close();
  for (const m of ['array', 'noid', 'text']) {
    o = await open(); browser = o.browser; page = o.page; ctl = o.ctl; mode = m;
    ctl.browse = n => n !== 'fig-2026.json' ? null : m === 'array' ? { body: '[1,2,3]' } : m === 'noid' ? { body: '{"name":["a"]}' } : { body: 'not json' };
    await page.goto(BASE + '#search'); await page.waitForFunction(() => !document.querySelector('.smsg [data-act="s-retry"]').hidden);
    s = await st(page);
    ok('list that is ' + m + ': counts as not read (message and 再試一次), no error; the next years are listed', s.n === 500 && /可能不完整/.test(s.status) && s.retry && ctl.errors.length === 0, JSON.stringify(s) + ctl.errors.join());
    await browser.close();
  }
  // junk part list
  o = await open(); browser = o.browser; page = o.page; ctl = o.ctl;
  const pj = { cats: ['<u>Cat</u>', 'Bricks'], cols: [[15, 'White', 'FFFFFF'], ['x', 'Bad', 'zz'], [88888, '<b>Odd</b>', 'javascript:1'], [777777, 'TooBig', '000000'], [88889, '', 'C91A09'], 5],
    id: ['3001', 'A<b>', 'P2', 'p2', 'P3', 'P4'], name: ['<svg onload="window.__x=3">', 'x', 'Two', 'two again', 'Three'], cat: [0, 1, 5, 1, 'x', 1], y0: [2027, 2027, 2027, 2027, 2020, 2027], y1: [2030, 1990, 'x', 2027, 2027, 3000], ns: [3, 1, 1, 1, 1, -4],
    col: [[0, 1, 2, 3, 4, 5, 9, 0, 'x'], 'x', [2], [0], [0], null], ci: [['/parts/elements/1.jpg', 1, 300126, 1, 1, 1, 1, 1], [1], ['0123456789abcdef0123456789abcdef0123'], [{ a: 1 }], [1]] };
  ctl.browse = n => n === 'part-2027.json' ? { body: pj } : null;
  await page.goto(BASE + '#search'); await settled(page);
  await tap(page, '.skind:has(input[value="part"])'); await page.waitForSelector('#sResults .cell'); await page.waitForTimeout(300);
  cells = await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 4).map(c => ({ id: c.dataset.id, label: c.getAttribute('aria-label'), img: (c.querySelector('img') || {}).src || '' })));
  ok('junk part list: usable rows only (3001, P2, p2, P4); part numbers that differ only in case are two parts; a year outside the list is dropped', cells.slice(0, 4).map(c => c.id).join() === '3001,P2,p2,P4', cells.map(c => c.id).join());
  ok('junk part list: picture codes give only catalogue paths', cells[0].img === 'https://cdn.rebrickable.com/media/parts/elements/1.jpg' && /thumbs\/parts\/photos\/88888\/P2-88888-0123456789abcdef0123456789abcdef0123\.jpg\/250x250p\.jpg$/.test(cells[1].img) && cells[3].img === '', cells.map(c => c.img).join(' '));
  await tap(page, '#sResults .cell[data-id="3001"]'); await page.waitForSelector('#dlgPart[open]');
  const dj = await page.evaluate(() => ({ title: document.querySelector('#partTitle').textContent, hues: Array.from(document.querySelectorAll('[data-act="part-color"]')).map(b => b.textContent), dots: Array.from(document.querySelectorAll('[data-act="part-color"] .dot')).map(d => d.getAttribute('style') || ''), kv: document.querySelector('#partBody .dkv').innerText.replace(/\s+/g, ' '), x: window.__x }));
  ok('junk part: window shows text only; colours without a usable code or name are skipped; a bad rgb gives a plain dot', dj.title === '<svg onload="window.__x=3">' && dj.hues.join() === 'White,<b>Odd</b>' && dj.dots.join('|') === 'background:#FFFFFF|' && dj.x === undefined && /分類 <u>Cat<\/u> 年份 2027–2030/.test(dj.kv), JSON.stringify(dj));
  ok('no page errors (junk lists)', ctl.errors.length === 0, ctl.errors.join(' | '));
  await browser.close();

  // 8. typing fast while lists are still arriving
  o = await open(); browser = o.browser; page = o.page; ctl = o.ctl;
  ctl.browse = n => n === 'index.json' ? null : { delay: 120 + (parseInt(n.replace(/\D/g, '')) % 7) * 60 };
  await page.goto(BASE + '#search'); await page.waitForSelector('#sQ');
  await page.type('#sQ', 'storm', { delay: 35 }); await page.waitForTimeout(260);
  await page.type('#sQ', 'trooper', { delay: 35 });
  for (let i = 0; i < 7; i++) await page.keyboard.press('Backspace', { delay: 30 });
  await page.type('#sQ', ' tr', { delay: 90 });
  await page.type('#sQ', 'ooper sand', { delay: 25 });
  const typedOk = await page.inputValue('#sQ');
  await page.waitForTimeout(300); await settled(page); s = await st(page);
  const w2 = ref.match(F, 'storm trooper sand');
  ok('typing fast while lists arrive: every key lands in the box', typedOk === 'storm trooper sand', typedOk);
  ok('…and the last text wins: count and rows as the reference', (w2.length ? s.sum === '共 ' + w2.length + ' 款' : /找不到/.test(s.foot)) && s.n === w2.length && !s.stale, JSON.stringify(s) + ' want ' + w2.length);
  ok('…each list was read once', new Set(ctl.hits).size === ctl.hits.length && ctl.hits.length === ref.ix.fig.files.length + 1, ctl.hits.length);
  // switching kinds quickly while reading
  ctl.hits.length = 0;
  await page.fill('#sQ', 'falcon');
  await page.click('.skind:has(input[value="set"])'); await page.waitForTimeout(380);
  await page.click('.skind:has(input[value="part"])'); await page.waitForTimeout(380);
  await page.click('.skind:has(input[value="set"])');
  await page.waitForTimeout(300); await settled(page); s = await st(page);
  ok('switching kinds while lists arrive: the page ends on the last kind with the reference count', s.sum.endsWith('共 ' + ref.match(S, 'falcon').length + ' 款') && await page.evaluate(() => document.querySelector('#sResults .cell').getAttribute('href').indexOf('#find=') === 0), JSON.stringify(s) + ' want ' + ref.match(S, 'falcon').length);
  ok('no page errors (fast typing)', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  await browser.close();

  // 9. opened as a file
  o = await open({ file: true }); browser = o.browser; page = o.page; ctl = o.ctl;
  await page.goto(require('url').pathToFileURL(REPO + '/index.html').href + '#search'); await page.waitForTimeout(500);
  s = await st(page);
  ok('opened as a file: the page says search needs the web site; no box, no kinds', s.status === '直接打開檔案時讀不到目錄資料，搜尋要從網站開啟才能用。' && !s.form && !s.kinds && !s.retry, JSON.stringify(s));
  ok('opened as a file: nothing was requested', ctl.hits.length === 0 && ctl.stray.length === 0, ctl.hits.join() + ctl.stray.join());
  await browser.close();
  finish('t17');
})();
