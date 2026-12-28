// the search page's own controls in the new layout: the pill, 篩選 (fold / unfold / dot / focus / kept per visit), 目錄 ⇄ 收藏, the three forms of the group-header note, keyboard order, names for screen readers
const { BASE, open, shot, ok, settled, shown, finish } = require('./h.js');
const ref = require('./ref.js');
(async () => {
  const { browser, page, ctl, ctx } = await open();
  const cdp = await ctx.newCDPSession(page);
  const F = ref.load('fig'), N = n => n.toLocaleString('zh-TW');
  const tap = async sel => { await page.waitForTimeout(400); await page.click(sel); await settled(page); };
  // ---- before the index is there: the two buttons in the pill cannot be pressed yet
  let hold = true;
  await page.route('**/data/browse/index.json', async route => { while (hold) await new Promise(r => setTimeout(r, 50)); try { await route.continue(); } catch (e) {} });
  await page.goto(BASE); await page.waitForTimeout(500);
  ok('index on its way: the pill is there, 目錄 ⇄ and 篩選 are disabled, the status line says it is reading', await page.evaluate(() => { const f = document.querySelector('#formSearch'); return !f.hidden && document.querySelector('[data-act="s-scope"]').disabled && document.querySelector('[data-act="s-filters"]').disabled && document.querySelector('#sTools').hidden && document.querySelector('#sStatus').textContent === '讀取目錄資料…' && document.querySelector('.smsg').offsetHeight > 0; }));
  hold = false; await settled(page); await page.waitForSelector('#sResults .cell');
  ok('index read: both buttons enabled, the status line is empty and takes no room', await page.evaluate(() => !document.querySelector('[data-act="s-scope"]').disabled && !document.querySelector('[data-act="s-filters"]').disabled && document.querySelector('#sStatus').textContent === '' && document.querySelector('.smsg').offsetHeight === 0));
  // #sStatus is what one sees, #sr alone is what is said; with a role of its own every change was said twice
  ok('no summary line: #sSummary is gone; one status region on the page, #sr, and #sStatus is only shown', await page.evaluate(() => !document.querySelector('#sSummary') && !document.querySelector('#sStatus').hasAttribute('role') && !document.querySelector('#sStatus').hasAttribute('aria-live') && document.querySelector('#sr').getAttribute('role') === 'status'));

  // ---- the pill
  const pill = await page.evaluate(() => { const f = document.querySelector('#formSearch'), r = f.getBoundingClientRect(), kids = Array.from(f.children), q = document.querySelector('#sQ'), cs = getComputedStyle(f);
    const inside = kids.every(k => { const b = k.getBoundingClientRect(); return b.left >= r.left - 0.5 && b.right <= r.right + 0.5 && b.top >= r.top - 0.5 && b.bottom <= r.bottom + 0.5; });
    return { order: kids.map(k => k.tagName + (k.dataset.act ? ':' + k.dataset.act : k.id ? '#' + k.id : k.className ? '.' + k.className : '')).join(' '), xs: kids.map(k => Math.round(k.getBoundingClientRect().left)).join(), inside, h: Math.round(r.height), radius: parseFloat(cs.borderTopLeftRadius), ph: q.placeholder, name: q.getAttribute('aria-label'), type: q.type, role: f.getAttribute('role'),
      qBorder: getComputedStyle(q).borderTopWidth, qH: Math.round(q.getBoundingClientRect().height), qFont: getComputedStyle(q).fontSize, lblFor: f.querySelector('label').htmlFor, div: Math.round(f.querySelector('.sdiv').getBoundingClientRect().width), fil: document.querySelector('[data-act="s-filters"]').getAttribute('aria-label') + '/' + document.querySelector('[data-act="s-filters"]').getAttribute('aria-expanded') + '/' + document.querySelector('[data-act="s-filters"]').getAttribute('aria-controls'), left: Math.round(r.left), right: Math.round(innerWidth - r.right) }; });
  ok('one pill: magnifier, text box, 目錄 ⇄, divider, 篩選 — in this order, all inside the same rounded box', pill.order === 'LABEL INPUT#sQ BUTTON:s-scope SPAN.sdiv BUTTON:s-filters' && pill.inside && pill.xs.split(',').every((x, i, a) => !i || +x > +a[i - 1]) && pill.radius >= pill.h / 2 - 1 && pill.h >= 48 && pill.h <= 56, JSON.stringify(pill));
  ok('pill: placeholder 搜尋名稱或編號, a search box with a name, no box of its own, 16 px text (no zoom on iPhone), the magnifier focuses it', pill.ph === '搜尋名稱或編號' && pill.name === '用名稱或編號搜尋目錄' && pill.type === 'search' && pill.role === 'search' && pill.qBorder === '0px' && pill.qH >= 44 && pill.qFont === '16px' && pill.lblFor === 'sQ', JSON.stringify(pill));
  ok('pill: 篩選 is an icon button named 篩選, expanded at the start, pointing at the filter block', pill.fil === '篩選/true/sFilters' && await page.evaluate(() => { const b = document.querySelector('[data-act="s-filters"]'); return b.innerText.trim() === '' && !!b.querySelector('svg[aria-hidden="true"]') && document.querySelector('.sdot').hidden && !!document.querySelector('#sFilters #sYearBox') && !!document.querySelector('#sFilters #sThemes') && !document.querySelector('#sFilters #sSort'); }), pill.fil);
  await page.focus('#sQ'); await page.keyboard.type('a'); await page.waitForTimeout(350); await settled(page);
  ok('typing in the box: the focus ring is drawn around the whole pill', await page.evaluate(() => { const f = getComputedStyle(document.querySelector('#formSearch')), q = getComputedStyle(document.querySelector('#sQ')); return f.outlineStyle === 'solid' && parseFloat(f.outlineWidth) >= 2 && (q.outlineStyle === 'none' || parseFloat(q.outlineWidth) === 0); }));
  await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page);

  // ---- kinds row
  const kinds = await page.evaluate(() => { const l = Array.from(document.querySelectorAll('#sKinds .skind')), row = document.querySelector('#sKinds').getBoundingClientRect(), sp = l.map(x => x.querySelector('span')), r = sp.map(x => x.getBoundingClientRect()), cs = sp.map(x => getComputedStyle(x));
    return { txt: sp.map(x => x.textContent).join('/'), centres: r.map(x => Math.round(((x.left + x.right) / 2 - row.left) / row.width * 100)).join(), under: cs.map(c => c.borderBottomColor !== 'rgba(0, 0, 0, 0)' && parseFloat(c.borderBottomWidth) >= 2).join(), color: cs.map(c => c.color).join('|'), ink: getComputedStyle(document.body).color, wUnder: Math.round(r[0].width), wCol: Math.round(l[0].getBoundingClientRect().width), line: getComputedStyle(document.querySelector('#sKinds')).borderBottomWidth, touch: l.every(x => x.getBoundingClientRect().height >= 44), flush: Math.abs(r[0].bottom - row.bottom) < 1.1 }; });
  ok('kinds: 人偶 / 套組 / 零件 spread evenly (centres at 1/6, 1/2, 5/6), a hairline under the row', kinds.txt === '人偶/套組/零件' && kinds.centres === '17,50,83' && kinds.line === '1px' && kinds.touch, JSON.stringify(kinds));
  ok('kinds: the chosen one is dark with a short thick underline (as wide as the word, sitting on the hairline), the others grey without one', kinds.under === 'true,false,false' && kinds.color.split('|')[0] === kinds.ink && kinds.color.split('|')[1] !== kinds.ink && kinds.wUnder < kinds.wCol / 2 && kinds.flush, JSON.stringify(kinds));

  // ---- 篩選: fold and unfold
  const fil = () => page.evaluate(() => { const b = document.querySelector('[data-act="s-filters"]'), box = document.querySelector('#sFilters'); return { exp: b.getAttribute('aria-expanded'), hidden: box.hidden, shows: !!box.getClientRects().length, dot: !document.querySelector('.sdot').hidden && !!document.querySelector('.sdot').getClientRects().length, title: b.title, focus: document.activeElement === b, sort: !!document.querySelector('#sSort').getClientRects().length, kinds: !!document.querySelector('#sKinds').getClientRects().length, top: Math.round(document.querySelector('#sResults').getBoundingClientRect().top + scrollY), n: document.querySelectorAll('#sResults .cell').length, sum: __sum() }; });
  const open0 = await fil();
  await tap('[data-act="s-filters"]');
  let f = await fil();
  ok('篩選 pressed: the years and the chip rows fold away, the sort row and the list stay; aria-expanded false; focus stays on the button', f.exp === 'false' && f.hidden && !f.shows && f.sort && f.kinds && f.focus && f.n === 500 && f.sum === open0.sum && f.top < open0.top - 60, JSON.stringify(f));
  ok('folded with no filter on: no dot', !f.dot && f.title === '', JSON.stringify(f));
  await shot(page, 'tL3-folded');
  await tap('[data-act="s-filters"]');
  f = await fil();
  ok('篩選 pressed again: unfolded, everything where it was', f.exp === 'true' && !f.hidden && f.shows && f.top === open0.top && f.focus && !f.dot, JSON.stringify(f));
  // keyboard
  await page.focus('[data-act="s-filters"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(100);
  f = await fil(); const k1 = f.exp;
  await page.keyboard.press('Space'); await page.waitForTimeout(100);
  f = await fil();
  ok('Enter and Space on 篩選 fold and unfold (keyboard presses are not held back as double taps)', k1 === 'false' && f.exp === 'true' && f.focus, k1 + ' ' + f.exp);
  // dot: a chip on, folded
  await tap('#sThemes [data-key="Star Wars"]');
  f = await fil();
  ok('a chip on while unfolded: no dot (the chip itself shows it)', !f.dot && f.exp === 'true');
  await tap('[data-act="s-filters"]');
  f = await fil();
  const sw = F.filter(r => r.top === 'Star Wars').length;
  ok('folded while a chip is on: a dot on the icon, a title that says so; the filter still applies', f.dot && f.title === '收起來的篩選裡還選著條件' && f.exp === 'false' && f.sum.endsWith('共 ' + N(sw) + ' 款'), JSON.stringify(f));
  const dot = await page.evaluate(() => { const d = document.querySelector('.sdot').getBoundingClientRect(), b = document.querySelector('[data-act="s-filters"]').getBoundingClientRect(); return { in: d.left >= b.left && d.right <= b.right && d.top >= b.top && d.bottom <= b.bottom, w: Math.round(d.width), corner: d.left > (b.left + b.right) / 2 && d.bottom < (b.top + b.bottom) / 2 + 2 }; });
  ok('the dot is small and on the upper right of the icon', dot.in && dot.w >= 7 && dot.w <= 11 && dot.corner, JSON.stringify(dot));
  await shot(page, 'tL3-folded-dot');
  // kept per visit: kind switch, another tab and back, a card and back
  await tap('.skind:has(input[value="set"])');
  f = await fil();
  ok('folded state is kept when the kind changes; the dot follows the kind (sets have no filter on)', f.exp === 'false' && f.hidden && !f.dot, JSON.stringify(f));
  await tap('.skind:has(input[value="fig"])');
  f = await fil();
  ok('back on figures: still folded, the dot is back', f.exp === 'false' && f.dot);
  await page.waitForTimeout(400); await page.click('.tabbar a[data-tab="collection"]'); await shown(page, 'collection');
  await page.waitForTimeout(400); await page.click('.tabbar a[data-tab="search"]'); await shown(page, 'search'); await settled(page);
  f = await fil();
  ok('folded state is kept across another tab and back', f.exp === 'false' && f.hidden && f.dot && f.sum.endsWith('共 ' + N(sw) + ' 款'), JSON.stringify(f));
  await tap('#sResults .cell >> nth=0'); await page.waitForSelector('#resHead'); await page.goBack(); await shown(page, 'search'); await settled(page);
  f = await fil();
  ok('folded state is kept across a card and the back button', f.exp === 'false' && f.hidden && f.dot);
  // years narrowed only -> dot too; text or 收藏 alone -> no dot
  await tap('[data-act="s-filters"]'); await tap('#sThemes [data-act="s-clear"]');
  await page.focus('#sY0'); for (let i = 0; i < 30; i++) await page.keyboard.press('ArrowRight'); await page.waitForTimeout(350); await settled(page);
  ok('years narrowed: the chosen years show small under the right end of the slider', await page.evaluate(() => { const y = document.querySelector('#sYears'), r = document.createRange(); r.selectNodeContents(y); const t = r.getBoundingClientRect(), box = document.querySelector('#sRange').getBoundingClientRect(), cs = getComputedStyle(y); return y.textContent === '2005–2026' && parseFloat(cs.fontSize) <= 13 && cs.color !== getComputedStyle(document.body).color && t.right <= box.right + 0.5 && t.right >= box.right - 16 && t.top >= box.top + 30; }), await page.textContent('#sYears'));
  await tap('[data-act="s-filters"]');
  f = await fil();
  ok('folded while only the years are narrowed: dot', f.dot && f.exp === 'false', JSON.stringify(f));
  await tap('[data-act="s-filters"]');
  await page.focus('#sY0'); await page.keyboard.press('Home'); await page.waitForTimeout(350); await settled(page);
  await page.fill('#sQ', 'trooper'); await page.press('#sQ', 'Enter'); await settled(page); await tap('[data-act="s-scope"]');
  await tap('[data-act="s-filters"]');
  f = await fil();
  ok('folded with only text and 收藏 on: no dot (neither is inside the folded block)', !f.dot && f.exp === 'false', JSON.stringify(f));
  ok('… the empty state\'s 清除篩選 still clears text and 收藏', /找不到符合的人偶/.test(await page.textContent('#sResults')));
  await tap('#sResults [data-act="s-clear"]');
  ok('清除篩選: text empty, 目錄 again, everything listed; the filter block stays folded (it is a way of looking, not a filter)', await page.inputValue('#sQ') === '' && await page.getAttribute('[data-act="s-scope"]', 'aria-pressed') === 'false' && await page.evaluate(() => __sum()) === '前 500 筆，共 16,868 款' && (await fil()).exp === 'false');
  await page.reload(); await settled(page); await page.waitForSelector('#sResults .cell');
  f = await fil();
  ok('after a reload the filter block is unfolded again', f.exp === 'true' && !f.hidden && !f.dot, JSON.stringify(f));

  // ---- group-header note: its three forms
  const heads = () => page.evaluate(() => Array.from(document.querySelectorAll('#sResults .sg')).map(h => { const b = h.firstElementChild; return { tag: b.tagName, nm: h.querySelector('.nm').textContent, n: h.querySelector('.n').textContent, chev: !!h.querySelector('svg'), order: Array.from(b.children).map(c => c.tagName === 'svg' ? 'svg' : c.className).join(), sizes: parseFloat(getComputedStyle(h.querySelector('.nm')).fontSize) + '/' + parseFloat(getComputedStyle(h.querySelector('.n')).fontSize), muted: getComputedStyle(h.querySelector('.n')).color !== getComputedStyle(h.querySelector('.nm')).color, hgt: Math.round(b.getBoundingClientRect().height) }; }));
  let hs = await heads();
  const y26 = F.filter(r => r.year === 2026).length;
  ok('first group, list cut at 500: 前 500 筆，共 16,868 款', hs[0].nm === '2026' && hs[0].n === '前 500 筆，共 16,868 款', JSON.stringify(hs[0]));
  ok('header: a button with chevron, then the year large, then the note small and muted; 44 px high', hs[0].tag === 'BUTTON' && hs[0].order === 'svg,nm,n' && hs[0].sizes === '18/13' && hs[0].muted && hs[0].hgt >= 44, JSON.stringify(hs[0]));
  await tap('[data-act="s-page"]'); await tap('[data-act="s-page"]');
  hs = await heads();
  const y25 = F.filter(r => r.year === 2025).length;
  ok('other groups carry their own count (2025: ' + N(y25) + ' 款); the first still the list total', hs.length >= 2 && hs[1].nm === '2025' && hs[1].n === N(y25) + ' 款' && hs[0].n === '前 1,500 筆，共 16,868 款' && y26 === 1050, JSON.stringify(hs.slice(0, 2)));
  await page.fill('#sQ', 'clone trooper'); await page.press('#sQ', 'Enter'); await settled(page);
  hs = await heads();
  const ct = ref.match(F, 'clone trooper');
  ok('first group, list not cut: its own number, then 共 ' + ct.length + ' 款; the others their own', ct.length < 500 && ct.length > 20 && hs[0].n === N(ct.filter(r => String(r.year || '') === (hs[0].nm === '年份不明' ? '' : hs[0].nm)).length) + ' 款，共 ' + N(ct.length) + ' 款' && hs.slice(1).every(h => /^[\d,]+ 款$/.test(h.n)) && hs.slice(1).reduce((a, h) => a + Number(h.n.replace(/\D/g, '')), 0) + ct.filter(r => String(r.year || '') === (hs[0].nm === '年份不明' ? '' : hs[0].nm)).length === ct.length, JSON.stringify(hs.map(h => h.nm + ':' + h.n)));
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'name'); await settled(page);
  hs = await heads();
  ok('a sort without groups (名稱): one plain header 搜尋結果 with the total, not a button, no chevron', hs.length === 1 && hs[0].tag === 'SPAN' && hs[0].nm === '搜尋結果' && hs[0].n === '共 ' + N(ct.length) + ' 款' && !hs[0].chev, JSON.stringify(hs));
  await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page);
  hs = await heads();
  ok('… and with everything listed: 搜尋結果 前 500 筆，共 16,868 款', hs.length === 1 && hs[0].n === '前 500 筆，共 16,868 款', JSON.stringify(hs));
  // a folded 其他符合的 must not leave an unreachable empty list when the text changes (the plain header cannot be folded)
  await page.fill('#sQ', 'sw05'); await page.press('#sQ', 'Enter'); await settled(page);
  hs = await heads();
  ok('number-like text with a sort without groups: 編號相符 (own count, then the total) and 其他結果', hs.length === 2 && hs[0].nm === '編號相符' && /^1 款，共 \d+ 款$/.test(hs[0].n) && hs[1].nm === '其他結果' && /^\d+ 款$/.test(hs[1].n), JSON.stringify(hs));
  await tap('#sResults .sg button >> nth=1');
  await page.fill('#sQ', 'yoda'); await page.press('#sQ', 'Enter'); await settled(page);
  ok('其他符合的 folded, then another text: the list (now under the plain header) shows', await page.evaluate(() => document.querySelectorAll('#sResults .cell').length) === ref.match(F, 'yoda').length && (await heads())[0].nm === '搜尋結果');
  await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page);
  await page.waitForTimeout(400); await page.selectOption('#sSort', 'year'); await settled(page);

  // ---- sort row
  const sort = await page.evaluate(() => { const row = document.querySelector('.ssort'), sel = document.querySelector('#sSort'), cs = getComputedStyle(sel), lbl = row.querySelector('label'), dir = document.querySelector('[data-act="s-dir"]'), view = document.querySelector('[data-act="s-view"]'), r = e => e.getBoundingClientRect(), grid = document.querySelector('.sgrid').getBoundingClientRect();
    return { order: Array.from(row.children).map(c => c.tagName + (c.dataset.act ? ':' + c.dataset.act : '')).join(' '), lbl: lbl.textContent + '/' + lbl.htmlFor + '/' + parseFloat(getComputedStyle(lbl).fontSize), native: sel.tagName, border: cs.borderTopWidth, bg: cs.backgroundColor, font: parseFloat(cs.fontSize), bigger: parseFloat(cs.fontSize) > parseFloat(getComputedStyle(lbl).fontSize), muted: getComputedStyle(lbl).color !== cs.color, caret: getComputedStyle(sel.parentElement, '::after').borderTopWidth, h: Math.round(r(sel).height),
      xs: [r(lbl).left, r(sel).left, r(dir).left, r(view).left].map(Math.round).join(), viewRight: Math.round(innerWidth - r(view).right), gridRight: Math.round(innerWidth - grid.right), dirLabel: dir.getAttribute('aria-label'), name: sel.labels.length && sel.labels[0].textContent }; });
  ok('sort row: 排序 (muted, small), the native select without a box in larger dark text with a caret, the arrow, and the view button at the far right', sort.order === 'LABEL SPAN BUTTON:s-dir BUTTON:s-view' && sort.lbl === '排序/sSort/14' && sort.native === 'SELECT' && sort.border === '0px' && sort.bg === 'rgba(0, 0, 0, 0)' && sort.bigger && sort.muted && sort.caret !== '0px' && sort.h >= 44 && sort.name === '排序' && sort.dirLabel === '由新到舊' && sort.viewRight <= 12, JSON.stringify(sort));

  // ---- keyboard order through the whole page (a short list, so the end is reachable)
  await page.fill('#sQ', 'will byers'); await page.press('#sQ', 'Enter'); await settled(page);
  await tap('#sThemes [data-key="City"]'); await tap('#sThemes [data-key="City"]');      // on and off again: no chip on, list as before
  await tap('#sThemes [data-key="Star Wars"]'); await tap('#sThemes [data-act="s-clear"]');
  await page.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0); });
  await page.focus('#viewTitle');
  const stops = [];
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return 'BODY'; const r = a.getBoundingClientRect(), vis = r.width > 0 && r.bottom > 0 && r.top < innerHeight; return (a.dataset.act ? a.dataset.act + (a.dataset.key ? ':' + a.dataset.key : a.dataset.which ? ':' + a.dataset.which : a.dataset.id ? ':' + a.dataset.id : '') : a.id ? '#' + a.id : a.name ? a.name : a.dataset.id ? a.dataset.id : a.dataset.tab ? 'tab:' + a.dataset.tab : a.tagName + ':' + a.textContent.trim().slice(0, 12)) + (a.dataset.tab && a.dataset.act ? '/tab:' + a.dataset.tab : '') + (vis ? '' : ' (out of view)'); });
    if (stops.length && s === stops[0]) break;
    if (s === 'BODY') break;
    stops.push(s);
  }
  const wantStops = ['settings', '#sQ', 's-scope', 's-filters', 'skind', '#sY0', '#sY1',
    's-chip:City', 's-chip:Star Wars', 's-chip:Ninjago', 's-chip:Collectible Minifigures', 's-chip:Friends', 's-chip:Super Heroes Marvel', 's-chip:Town', 's-chip:Harry Potter', 's-chip:Seasonal', 's-chip:Disney', 's-more:theme',
    '#sSort', 's-dir', 's-view', 'skip-nav', 's-group:2026', 'st013', 's-group:2019', 'st003', 'A:Rebrickable ↗', 'tab:history', 'tab:stats', 'scan-tab/tab:scan', 'tab:collection', 'search-tab/tab:search'];
  const got = stops.map(s => s.replace(/^A:Rebrickable.*$/, 'A:Rebrickable ↗').replace(/^s-group:(\d+)$/, 's-group:$1'));
  // cells are links without data-act: they report their data-id
  const norm = got.map(s => s.replace(/^#?(st0\d\d)$/, '$1'));
  ok('keyboard order: gear, text box, 目錄 ⇄, 篩選, kinds, the two year handles, the chips then the round button, sort, direction, view, 跳到主選單, then each group header followed by its tiles, the source link, and the bar 紀錄 統計 掃描 收藏 搜尋', JSON.stringify(norm) === JSON.stringify(wantStops), norm.join(' > '));
  ok('keyboard: every stop is in view when it has the focus (nothing focused under the bar or off-screen)', !stops.some(s => /out of view/.test(s)), stops.filter(s => /out of view/.test(s)).join());
  // focus is never hidden behind the bar: tab to the last tile of a long list
  await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page);
  await page.evaluate(() => { const c = document.querySelectorAll('#sResults .cell'); c[c.length - 1].focus(); });
  const lastCell = await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(), sc = document.querySelector('.tabbar a.scan').getBoundingClientRect(), nav = document.querySelector('.tabbar').getBoundingClientRect(); return { bottom: Math.round(r.bottom), scanTop: Math.round(sc.top), navTop: Math.round(nav.top) }; });
  ok('the last tile, focused by keyboard, is scrolled clear of the bar and the raised button', lastCell.bottom <= lastCell.scanTop, JSON.stringify(lastCell));
  // folded: the hidden controls are not tab stops
  await page.evaluate(() => scrollTo(0, 0)); await tap('[data-act="s-filters"]');
  await page.focus('[data-act="s-filters"]'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  ok('folded: after 篩選 and the kinds the next stop is the sort (years and chips are skipped)', await page.evaluate(() => document.activeElement.id) === 'sSort', await page.evaluate(() => document.activeElement.id || document.activeElement.dataset.act));
  await tap('[data-act="s-filters"]');

  // ---- names for screen readers (what the browser's accessibility tree says)
  await page.evaluate(() => localStorage.setItem('mfs.collection', JSON.stringify([{ id: 'ani027', type: 'fig', name: 'x', qty: 12, cond: 'U' }, { id: '3001', type: 'part', name: 'x', qty: 3, cond: 'U' }])));
  await page.reload(); await settled(page); await page.waitForSelector('#sResults .cell');
  await cdp.send('Accessibility.enable'); await cdp.send('DOM.enable');
  const ax = async sel => { const { root } = await cdp.send('DOM.getDocument', { depth: 0 }); const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: sel }); const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false }); const n = nodes[0]; const prop = k => { const p = (n.properties || []).find(x => x.name === k); return p ? p.value.value : undefined; };
    return { role: n.role && n.role.value, name: n.name ? n.name.value : '', desc: n.description ? n.description.value : '', pressed: prop('pressed'), expanded: prop('expanded'), ignored: n.ignored }; };
  const kids = async sel => { const { root } = await cdp.send('DOM.getDocument', { depth: 0 }); const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: sel }); const { nodes } = await cdp.send('Accessibility.queryAXTree', { nodeId, role: 'image' }); const t = await cdp.send('Accessibility.queryAXTree', { nodeId, role: 'StaticText' }); return { images: nodes.filter(n => !n.ignored).length, texts: t.nodes.filter(n => !n.ignored).map(n => n.name.value).join('|') }; };
  const r0 = F[0];
  let a = await ax('#sResults .cell');
  ok('picture-only tile (figure): a link whose name is number, name, year and how many are in the collection; the title adds no second reading', a.role === 'link' && a.name === 'ani027 ' + r0.name + '，2026 年，收藏裡有 12 個' && (a.desc === '' || a.desc === a.name) && r0.id === 'ani027', JSON.stringify(a));
  let k = await kids('#sResults .cell');
  ok('tile: the picture and the quantity badge are not read on their own (the name already says it)', k.images === 0 && k.texts === '', JSON.stringify(k));
  ok('tile: the same words are the title (shown on hover), nothing visible but the picture and the badge', await page.evaluate(() => { const c = document.querySelector('#sResults .cell'); return c.title === c.getAttribute('aria-label') && c.innerText.trim() === '12' && c.querySelector('.own').getAttribute('aria-hidden') === 'true' && c.querySelector('img, svg') !== null; }));
  a = await ax('#sResults .cell:nth-of-type(3)'); const third = await page.evaluate(() => document.querySelectorAll('#sResults .cell')[2].dataset.id);
  ok('a tile without a picture (placeholder icon) has its name too', a.role === 'link' && a.name.indexOf(third + ' ') === 0 && / 年$/.test(a.name), JSON.stringify(a));
  a = await ax('[data-act="s-scope"]');
  ok('目錄 ⇄: a toggle button named 目錄, not pressed, described by what pressing does', a.role === 'button' && a.name === '目錄' && a.pressed === 'false' && a.desc === '現在列的是整份目錄，按一下只列收藏裡有的', JSON.stringify(a));
  a = await ax('[data-act="s-filters"]');
  ok('篩選: a button named 篩選, expanded', a.role === 'button' && a.name === '篩選' && a.expanded === true, JSON.stringify(a));
  a = await ax('#sSort');
  ok('the sort select is named 排序 by its label', /combobox|popupbutton|menulistpopup|listbox/i.test(a.role) && a.name === '排序', JSON.stringify(a));
  a = await ax('[data-act="s-view"]');
  ok('view button: named by what pressing does (改用清單顯示)', a.role === 'button' && a.name === '改用清單顯示', JSON.stringify(a));
  a = await ax('#sThemes [data-act="s-more"]');
  ok('round button: named 搜尋主題', a.role === 'button' && a.name === '搜尋主題', JSON.stringify(a));
  a = await ax('#sThemes [data-key="City"]');
  ok('a chip: toggle button named by its name and count', a.role === 'button' && /^City\s*1\.9k$/.test(a.name) && a.pressed === 'false', JSON.stringify(a));
  a = await ax('#sResults .sg button');
  ok('group header: a button inside a heading, named by the year and the note, expanded', a.role === 'button' && a.name.replace(/\s+/g, '') === '2026前500筆，共16,868款' && a.expanded === true && await page.evaluate(() => document.querySelector('#sResults .sg').tagName) === 'H2', JSON.stringify(a));
  a = await ax('.tabbar a[data-tab="scan"]');
  ok('the round scan button: a link named 掃描', a.role === 'link' && a.name === '掃描', JSON.stringify(a));
  a = await ax('#sY0'); const a1 = await ax('#sY1');
  ok('year handles: sliders named 最早年份 / 最晚年份 inside a group named 年份', a.role === 'slider' && a.name === '最早年份' && a1.name === '最晚年份' && (await ax('#sYearBox')).name === '年份', JSON.stringify([a, a1]));
  await tap('.skind:has(input[value="part"])'); await page.fill('#sQ', '3001'); await page.press('#sQ', 'Enter'); await settled(page);
  a = await ax('#sResults .cell');
  ok('picture-only tile (part): a button named by number, name, years and the quantity', a.role === 'button' && /^3001 Brick 2 x 4，\d{4}–\d{4}，收藏裡有 3 個$/.test(a.name) && (a.desc === '' || a.desc === a.name), JSON.stringify(a));
  ok('parts: the year group is named 首次出現年份 for screen readers', (await ax('#sYearBox')).name === '首次出現年份');
  await tap('[data-act="s-view"]');
  a = await ax('#sResults .cell');
  ok('list row: named by its visible text (name, number, category, years, colours, sets, quantity)', a.role === 'button' && /Brick 2 x 4/.test(a.name) && /3001/.test(a.name) && /收藏裡有 3 個/.test(a.name), JSON.stringify(a));
  a = await ax('[data-act="s-view"]');
  ok('view button in list view: 改用格狀顯示', a.name === '改用格狀顯示', JSON.stringify(a));

  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  finish('tL3');
  await browser.close();
})();
