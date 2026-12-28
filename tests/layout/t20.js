// layout: 320 and 390 wide with touch, light and dark; 1280 wide. Target sizes, no sideways scroll, screenshots to look at.
const { BASE, open, shot, ok, settled, finish, chromium } = require('./h.js');
(async () => {
  const browser = await chromium.launch();
  const sizes = [['390', { viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: 'light' }], ['320', { viewport: { width: 320, height: 568 }, hasTouch: true, colorScheme: 'light' }], ['320d', { viewport: { width: 320, height: 568 }, hasTouch: true, colorScheme: 'dark' }], ['390d', { viewport: { width: 390, height: 844 }, hasTouch: true, colorScheme: 'dark' }], ['1280', { viewport: { width: 1280, height: 800 }, hasTouch: false, colorScheme: 'light' }], ['1280d', { viewport: { width: 1280, height: 800 }, hasTouch: false, colorScheme: 'dark' }]];
  for (const [name, c] of sizes) {
    const { page, ctl, ctx } = await open({ browser, ctx: c });
    await ctx.addInitScript(() => { if (!localStorage.getItem('mfs.collection')) localStorage.setItem('mfs.collection', JSON.stringify([{ id: 'ani027', type: 'fig', name: 'x', qty: 12, cond: 'U' }, { id: '3001', type: 'part', name: 'x', qty: 3, cond: 'U' }])); });
    await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
    const tap = async sel => { await page.waitForTimeout(400); await page.click(sel); await settled(page); };
    const small = () => page.evaluate(() => {
      const bad = [];
      const scope = document.querySelector('dialog[open]') || document.body;
      scope.querySelectorAll('#view-search a, #view-search button, #view-search input, #view-search select, #view-search label, .tabbar a, dialog[open] button, dialog[open] a, dialog[open] input, dialog[open] label').forEach(el => {
        if (!el.getClientRects().length || el.closest('[hidden]')) return;
        if (el.matches('.skind input, #sY0, #sY1, .pick input, .help a, .spill label, .ssort label, .skip:not(:focus)')) return;      // judged through their label / wrapper; a link inside a sentence is text; the magnifier in the pill and the word 排序 are labels of the field next to them, not targets of their own
        if (el.closest('dialog') && !el.closest('dialog[open]')) return;
        const r = el.getBoundingClientRect();
        if (r.height < 43.5 || r.width < 43.5) bad.push((el.dataset.act || el.id || el.className || el.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      });
      return bad;
    });
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(name + ': figures grid — no sideways scroll', await wide() <= 0, await wide());
    let b = await small();
    ok(name + ': figures grid — every target is at least 44 px', b.length === 0, b.slice(0, 8).join(' | '));
    // 跳到主選單 cannot be seen or pressed until the Tab key reaches it; then it is a target like the others
    ok(name + ': 跳到主選單, once it has the focus, is at least 44 px', await page.evaluate(() => { const e = document.querySelector('.skip'); e.focus(); const r = e.getBoundingClientRect(); e.blur(); return r.width >= 44 && r.height >= 44; }));
    ok(name + ': the year handles sit in a strip at least 44 px high; the bars stand on the track', await page.evaluate(() => { const r = document.querySelector('#sRange').getBoundingClientRect(), h = document.querySelector('#sHist').getBoundingClientRect(), f = document.querySelector('#sRange .fill').getBoundingClientRect(), y0 = document.querySelector('#sY0').getBoundingClientRect();
      return r.height >= 44 && Math.abs(h.bottom - f.top) < 0.6 && h.top >= r.top && Math.abs((y0.top + y0.bottom) / 2 - (f.top + f.bottom) / 2) < 0.6; }));
    ok(name + ': the bar — four tabs in one row and the round scan button in the middle, half above the bar', await page.evaluate(() => { const a = Array.from(document.querySelectorAll('.tabbar a')), r = a.map(x => x.getBoundingClientRect()), bar = document.querySelector('.tabbar').getBoundingClientRect(), t = [0, 1, 3, 4].map(i => r[i]), sc = r[2];
      return a.length === 5 && a[2].dataset.tab === 'scan' && t.every(x => Math.abs(x.top - t[0].top) < 1 && x.width >= 44 && x.height >= 44) && r[4].right <= innerWidth + 0.5 && r[0].left >= -0.5 &&
        Math.abs(sc.width - 64) < 1 && Math.abs(sc.height - 64) < 1 && Math.abs((sc.left + sc.right) / 2 - innerWidth / 2) < 1 && Math.abs((sc.top + sc.bottom) / 2 - bar.top) < 1.6 && sc.left >= r[1].left + r[1].width / 2 + 12 && sc.right <= r[3].left + r[3].width / 2 - 12; }));
    const cols = await page.evaluate(() => { const c = Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 30).map(x => Math.round(x.getBoundingClientRect().left)); return new Set(c).size; });
    ok(name + ': grid has ' + (c.viewport.width <= 520 ? 'three columns' : 'more than three columns'), c.viewport.width <= 520 ? cols === 3 : cols > 3, cols);
    ok(name + ': pictures are square tiles and nothing else: no number under them, the cell is as high as the picture', await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 12).every(x => { const p = x.querySelector('.pic').getBoundingClientRect(), c = x.getBoundingClientRect(); return Math.abs(p.width - p.height) < 1 && Math.abs(c.height - p.height) < 1 && !x.querySelector('.no') && x.innerText.replace(/\d+/, '').trim() === '' && (!x.querySelector('img') || getComputedStyle(x.querySelector('img')).objectFit === 'contain'); })));
    await shot(page, 't20-' + name + '-fig');
    await tap('[data-act="s-view"]');
    ok(name + ': figures list — no sideways scroll', await wide() <= 0, await wide());
    b = await small(); ok(name + ': figures list — targets', b.length === 0, b.slice(0, 8).join(' | '));
    await shot(page, 't20-' + name + '-fig-list');
    await tap('.skind:has(input[value="part"])'); await page.waitForSelector('#sResults .cell');
    ok(name + ': parts list — no sideways scroll', await wide() <= 0, await wide());
    await page.fill('#sQ', '3001'); await page.press('#sQ', 'Enter'); await settled(page);
    await shot(page, 't20-' + name + '-part-list');
    await tap('[data-act="s-view"]');
    ok(name + ': parts grid — no sideways scroll', await wide() <= 0, await wide());
    b = await small(); ok(name + ': parts grid — targets', b.length === 0, b.slice(0, 8).join(' | '));
    ok(name + ': chip rows scroll inside themselves', await page.evaluate(() => { const r = document.querySelector('#sCats .schips'), row = document.querySelector('#sCats'); return r.scrollWidth > r.clientWidth && getComputedStyle(r).overflowX === 'auto' && getComputedStyle(row).overflowX === 'visible' && row.querySelector('[data-act="s-more"]').getBoundingClientRect().right <= innerWidth; }));
    await tap('#sResults .cell[data-id="3001"]'); await page.waitForSelector('#dlgPart[open]'); await page.waitForTimeout(350);
    b = await small(); ok(name + ': part window — targets', b.length === 0, b.slice(0, 8).join(' | '));
    ok(name + ': part window fits the screen width', await page.evaluate(() => { const r = document.querySelector('#dlgPart').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && document.querySelector('#dlgPart').scrollWidth <= document.querySelector('#dlgPart').clientWidth; }));
    await shot(page, 't20-' + name + '-part-dlg');
    await page.click('#dlgPart [data-act="close-dlg"]');
    await tap('#sCats [data-act="s-more"]'); await page.waitForSelector('#dlgPick[open]'); await page.waitForTimeout(350);
    b = await small(); ok(name + ': pick window — targets', b.length === 0, b.slice(0, 8).join(' | '));
    ok(name + ': pick window — the list scrolls inside, the buttons stay in view', await page.evaluate(() => { const d = document.querySelector('#dlgPick').getBoundingClientRect(), f = document.querySelector('#dlgPick .dlg-foot').getBoundingClientRect(), l = document.querySelector('#pickList'); return d.bottom <= innerHeight + 1 && f.bottom <= innerHeight && l.scrollHeight > l.clientHeight && Array.from(document.querySelectorAll('#pickList .pick')).every(p => p.getBoundingClientRect().height >= 44); }));
    await shot(page, 't20-' + name + '-pick');
    await page.click('#dlgPick .dlg-foot [data-act="close-dlg"]'); await page.waitForTimeout(200); await settled(page);
    await tap('.skind:has(input[value="set"])'); await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page); await page.waitForSelector('#sResults .cell');
    ok(name + ': sets grid — no sideways scroll', await wide() <= 0, await wide());
    await page.waitForTimeout(400); await page.selectOption('#sSort', 'theme'); await settled(page);
    await shot(page, 't20-' + name + '-set-theme');
    await page.fill('#sQ', 'qqqqzz'); await page.press('#sQ', 'Enter'); await settled(page);
    b = await small(); ok(name + ': nothing found — targets, no sideways scroll', b.length === 0 && await wide() <= 0, b.join(' | '));
    ok(name + ': no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
    ok(name + ': no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
    await ctx.close();
  }
  finish('t20');
  await browser.close();
})();
