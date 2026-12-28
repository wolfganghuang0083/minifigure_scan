// every sort and direction for the three kinds, compared with the reference
const { BASE, open, shot, ok, settled, finish } = require('./h.js');
const ref = require('./ref.js');
const SORTS = { fig: ['year', 'name', 'id', 'theme', 'np', 'ns'], set: ['year', 'name', 'id', 'theme', 'np', 'nf'], part: ['year', 'name', 'id', 'cat', 'nc', 'ns'] };
// the menu, in this order
const MENU = { fig: 'year=年份 theme=主題 np=零件數 have=已有零件數 ratio=已有零件比例 name=名稱 id=編號 ns=出現套組數', set: 'year=年份 theme=主題 np=零件數 nf=人偶數 name=名稱 id=編號', part: 'year=年份 cat=分類 nc=顏色數 ns=出現套組數 name=名稱 id=編號' };
(async () => {
  const { browser, page, ctl } = await open();
  await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
  const ids = () => page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).map(c => c.dataset.id));
  for (const kind of ['fig', 'set', 'part']) {
    const rows = ref.load(kind);
    if (kind !== 'fig') { await page.waitForTimeout(400); await page.click('.skind:has(input[value="' + kind + '"])'); await settled(page); await page.waitForSelector('#sResults .cell'); }
    const opts = await page.evaluate(() => Array.from(document.querySelectorAll('#sSort option')).map(o => o.value + '=' + o.textContent));
    console.log(kind, opts.join(' '));
    ok(kind + ': sort menu entries and their order, no price', opts.join(' ') === MENU[kind], opts.join(' '));
    for (const s of SORTS[kind]) {
      await page.waitForTimeout(400);
      await page.selectOption('#sSort', s); await settled(page);
      for (const flip of [false, true]) {
        if (flip) { await page.waitForTimeout(400); await page.click('[data-act="s-dir"]'); await settled(page); }
        const got = await ids(), want = ref.sorted(rows, s, flip).slice(0, 500).map(r => r.key);
        let bad = -1; for (let i = 0; i < want.length; i++) if (got[i] !== want[i]) { bad = i; break; }
        const lbl = await page.getAttribute('[data-act="s-dir"]', 'aria-label');
        const sum = await page.evaluate(() => __sum());
        ok(kind + ' sort ' + s + (flip ? ' flipped' : '') + ': first 500 cells in the reference order', got.length === 500 && bad < 0, bad >= 0 ? 'at ' + bad + ' got ' + got[bad] + ' want ' + want[bad] : got.length);
        ok(kind + ' sort ' + s + (flip ? ' flipped' : '') + ': summary', sum === '前 500 筆，共 ' + rows.length.toLocaleString('zh-TW') + ' 款', sum);
        console.log('  ', s, flip, lbl, got.slice(0, 3).join(','));
      }
    }
    // back to the default for the next kind's checks
    await page.waitForTimeout(400); await page.selectOption('#sSort', 'year'); await settled(page);
  }
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  finish('t10');
  await browser.close();
})();
