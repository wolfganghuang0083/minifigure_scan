// start page, addresses, every #scan link, the bottom bar (order, sizes, current tab, safe area), nothing hidden behind the raised button, centred title — at 320 and 390
const { BASE, openCam, camState, pick, shot, ok, settled, shown, finish } = require('./hl.js');
(async () => {
  for (const [name, vp] of [['390', { width: 390, height: 844 }], ['320', { width: 320, height: 568 }]]) {
    const { browser, page, ctl, ctx } = await openCam({ ctx: { viewport: vp } });
    const tap = async sel => { await page.waitForTimeout(400); await page.click(sel); };
    // ---- start page
    await page.goto(BASE); await settled(page); await page.waitForSelector('#sResults .cell');
    let s = await camState(page);
    ok(name + ': no hash opens the search page (title, current tab, document title), no camera request', s.view === 'view-search' && s.hash === '' && s.title === '搜尋' && s.cur === 'search' && s.gum === 0 && /^搜尋｜積木人偶掃描器$/.test(await page.title()), JSON.stringify(s) + ' ' + await page.title());
    ok(name + ': the search page is what the file itself shows before any script runs (no flash of the scan page)', await page.evaluate(async () => { const t = await (await fetch(location.pathname)).text(); return /<section id="view-scan" hidden>/.test(t) && /<section id="view-search">/.test(t) && /<h1 id="viewTitle" tabindex="-1">搜尋<\/h1>/.test(t); }));
    for (const hash of ['#', '#nope', '#scan2', '#Scan', '#search/x', '#find']) {
      await page.goto(BASE + hash); await page.reload(); await settled(page);
      s = await camState(page);
      ok(name + ': unknown hash ' + hash + ' opens the search page', s.view === 'view-search' && s.title === '搜尋' && s.cur === 'search' && s.gum === 0, JSON.stringify(s));
    }
    for (const [hash, view] of [['#scan', 'scan'], ['#collection', 'collection'], ['#stats', 'stats'], ['#history', 'history'], ['#search', 'search']]) {
      await page.goto(BASE + hash); await page.reload(); await shown(page, view);
      s = await camState(page);
      ok(name + ': ' + hash + ' by address opens its own page; the camera is not asked for', s.view === 'view-' + view && s.cur === view && s.gum === 0 && s.stage === 'idle', JSON.stringify(s));
    }
    await page.goto(BASE + '#find=sw0585'); await page.reload(); await page.waitForSelector('#resHead');
    s = await camState(page);
    ok(name + ': #find=… still opens the look-up on the scan page', s.view === 'view-scan' && s.title === '查編號' && s.cur === 'scan' && s.gum === 0, JSON.stringify(s));
    // ---- every link to #scan (none of them is the round button): lands on the scan page, never starts the camera
    const viaLink = async (label, sel) => { await page.waitForTimeout(400); await page.locator(sel).first().scrollIntoViewIfNeeded(); await page.locator(sel).first().click(); await shown(page, 'scan'); await page.waitForTimeout(300); const c = await camState(page);
      ok(name + ': link ' + label + ' lands on the scan page and does not start the camera', c.view === 'view-scan' && c.hash === '#scan' && c.gum === 0 && c.stage !== 'live' && !c.live, JSON.stringify(c)); };
    await page.waitForFunction(() => document.querySelector('#results a[href="#scan"]'));
    ok(name + ': the look-up card ends with 回到掃描', await page.textContent('#results .actions a[href="#scan"]') === '回到掃描');
    await viaLink('回到掃描 (look-up card)', '#results .actions a[href="#scan"]');
    for (const [v, txt] of [['collection', '去掃描'], ['stats', '去掃描'], ['history', '去掃描']]) {
      await page.goto(BASE + '#' + v); await shown(page, v);
      ok(name + ': empty ' + v + ' page offers ' + txt, await page.textContent('#view-' + v + ' a[href="#scan"]') === txt);
      await viaLink(txt + ' (' + v + ')', '#view-' + v + ' a[href="#scan"]');
    }
    // a scan result, then a look-up over it: 回到剛才的掃描結果
    await page.goto(BASE + '#scan'); await shown(page, 'scan');
    await pick(page); await page.waitForSelector('#resHead'); await page.waitForFunction(() => !document.querySelector('#stage').classList.contains('busy'));
    await page.fill('#findQ', 'st003'); await page.press('#findQ', 'Enter'); await page.waitForFunction(() => /^#find=st003/.test(location.hash) && document.querySelector('#results a[data-resume]'));
    ok(name + ': look-up over a scan result ends with 回到剛才的掃描結果', await page.textContent('#results a[data-resume]') === '回到剛才的掃描結果');
    await viaLink('回到剛才的掃描結果', '#results a[data-resume]');
    s = await camState(page);
    ok(name + ': … and the scan result is back', s.res && s.stage === 'shot', JSON.stringify(s));
    // a record opened from 紀錄 goes to #scan too
    await tap('.tabbar a[data-tab="history"]'); await shown(page, 'history');
    await tap('#view-history [data-act="hist-open"]'); await shown(page, 'scan'); await page.waitForTimeout(300);
    s = await camState(page);
    ok(name + ': a record opened from 紀錄 shows on the scan page, no camera', s.view === 'view-scan' && s.hash === '#scan' && s.res && s.gum === 0, JSON.stringify(s));

    // ---- the bar
    const bar = () => page.evaluate(() => { const a = Array.from(document.querySelectorAll('.tabbar a')), nav = document.querySelector('.tabbar').getBoundingClientRect(), r = a.map(x => x.getBoundingClientRect());
      return { order: a.map(x => (x.textContent.trim() || '(' + x.getAttribute('aria-label') + ')') + '>' + x.getAttribute('href') + '/' + x.dataset.tab).join(' '), cur: a.filter(x => x.hasAttribute('aria-current')).map(x => x.dataset.tab + '=' + x.getAttribute('aria-current')).join(),
        sizes: r.map(x => Math.round(x.width) + 'x' + Math.round(x.height)).join(' '), min: Math.min.apply(null, r.map(x => Math.min(x.width, x.height))), scan: { w: r[2].width, h: r[2].height, cx: (r[2].left + r[2].right) / 2, cy: (r[2].top + r[2].bottom) / 2, top: r[2].top },
        nav: { top: nav.top, bottom: nav.bottom, h: nav.height, left: nav.left, right: nav.right }, icons: a.map(x => x.querySelectorAll('svg[aria-hidden="true"]').length).join(''), label: a[2].getAttribute('aria-label'), act: a[2].dataset.act || '', vis: a[2].innerText.trim(),
        accent: getComputedStyle(a[2]).backgroundColor === getComputedStyle(a.find(x => x.hasAttribute('aria-current') && x !== a[2]) || document.createElement('i')).color, round: getComputedStyle(a[2]).borderRadius, heart: /M12 20\.3/.test(a[3].innerHTML), mag: /circle cx="11" cy="11" r="7"/.test(a[4].innerHTML), cam: /circle cx="12" cy="13"/.test(a[2].innerHTML),
        overlap: r.some((x, i) => i !== 2 && x.left < r[2].right && x.right > r[2].left && x.top < r[2].bottom && x.bottom > r[2].top && (() => { const ic = a[i].querySelector('svg').getBoundingClientRect(); return ic.left < r[2].right && ic.right > r[2].left; })()), iw: innerWidth, ih: innerHeight }; });
    await page.goto(BASE + '#search'); await settled(page);
    let b = await bar();
    ok(name + ': bar order 紀錄 · 統計 · (掃描) · 收藏 · 搜尋, each a link to its own page', b.order === '紀錄>#history/history 統計>#stats/stats (掃描)>#scan/scan 收藏>#collection/collection 搜尋>#search/search', b.order);
    ok(name + ': every target in the bar is at least 44 px', b.min >= 44, b.sizes);
    ok(name + ': the scan button is a 64 px circle in the accent colour, centred, its centre on the top edge of the bar (half sticking out)', Math.abs(b.scan.w - 64) < 0.6 && Math.abs(b.scan.h - 64) < 0.6 && b.round === '50%' && Math.abs(b.scan.cx - b.iw / 2) < 0.6 && Math.abs(b.scan.cy - b.nav.top) < 1.6 && b.scan.top < b.nav.top - 28 && b.accent, JSON.stringify(b.scan) + ' ' + JSON.stringify(b.nav) + ' ' + b.accent);
    ok(name + ': the scan button has a camera icon, the name 掃描 (aria-label) and no visible text; 收藏 has a heart, 搜尋 a magnifier; one icon each', b.label === '掃描' && b.vis === '' && b.icons === '11111' && b.heart && b.mag && b.cam, JSON.stringify([b.label, b.vis, b.icons, b.heart, b.mag, b.cam]));
    ok(name + ': the bar spans the screen, sits at the bottom and no neighbour\'s icon is under the round button', b.nav.left === 0 && b.nav.right === b.iw && Math.abs(b.nav.bottom - b.ih) < 0.6 && !b.overlap, JSON.stringify(b.nav));
    for (const v of ['history', 'stats', 'scan', 'collection', 'search']) {
      await page.goto(BASE + '#' + v); await shown(page, v);
      b = await bar();
      ok(name + ': on ' + v + ' exactly that tab is aria-current="page"', b.cur === v + '=page', b.cur);
    }
    // ---- nothing hidden behind the bar or the raised button; centred title; no sideways scroll — on all five pages, with enough content to scroll
    await page.evaluate(() => {
      const rows = []; for (let i = 0; i < 40; i++) rows.push({ id: 'sw' + String(1000 + i), type: 'fig', name: 'Figure ' + i, qty: 1 + i % 3, cond: 'U', price: 100 + i, category: 'Star Wars', at: 1700000000000 + i });
      localStorage.setItem('mfs.collection', JSON.stringify(rows));
    });
    const fit = async v => page.evaluate(v => { window.scrollTo(0, document.documentElement.scrollHeight); const sec = document.querySelector('#view-' + v), kids = Array.from(sec.querySelectorAll('*')).filter(e => e.getClientRects().length), last = Math.max.apply(null, kids.map(e => e.getBoundingClientRect().bottom));
      const sc = document.querySelector('.tabbar a.scan').getBoundingClientRect(), nav = document.querySelector('.tabbar').getBoundingClientRect(), h1 = document.querySelector('#viewTitle'), r = document.createRange(); r.selectNodeContents(h1); const t = r.getBoundingClientRect(), gear = document.querySelector('.top [data-act="settings"]').getBoundingClientRect();
      return { last: Math.round(last), scanTop: Math.round(sc.top), navTop: Math.round(nav.top), scrolled: Math.round(scrollY), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, titleOff: Math.round(((t.left + t.right) / 2 - innerWidth / 2) * 10) / 10, gearRight: Math.round(innerWidth - gear.right), gearW: Math.round(gear.width) }; }, v);
    for (const v of ['search', 'collection', 'stats', 'history', 'scan']) {
      await page.goto(BASE + '#' + v); await page.reload(); await shown(page, v); if (v === 'search') { await settled(page); await page.waitForSelector('#sResults .cell'); }
      await page.waitForTimeout(200);
      const f = await fit(v);
      ok(name + ': ' + v + ' — scrolled to the end, the last thing on the page is above the raised button (not behind it or the bar)', f.last <= f.scanTop && f.scanTop < f.navTop, JSON.stringify(f));
      ok(name + ': ' + v + ' — no sideways scroll', f.wide <= 0, f.wide);
      ok(name + ': ' + v + ' — the title is in the middle of the screen, the gear stays at the right', Math.abs(f.titleOff) <= 0.6 && f.gearRight >= 12 && f.gearRight <= 24 && f.gearW >= 44, JSON.stringify(f));
      await shot(page, 'tL1-' + name + '-' + v + '-end');
    }
    // the search page scrolled to its real end (顯示更多 in view)
    await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults [data-act="s-page"]');
    const more = await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); const m = document.querySelector('#sResults .sfoot').getBoundingClientRect(), sc = document.querySelector('.tabbar a.scan').getBoundingClientRect(); return { foot: Math.round(m.bottom), scanTop: Math.round(sc.top), btn: document.querySelector('[data-act="s-page"]').textContent }; });
    ok(name + ': search — 顯示更多 and the source note end above the raised button', more.foot <= more.scanTop && /^顯示更多（還有 16,368 款）$/.test(more.btn), JSON.stringify(more));
    // ---- safe area: with a 34 px inset the bar grows by it, the button stays on the bar's top edge, the page's bottom room grows too
    const base = await bar();
    await page.addStyleTag({ content: ':root{--safe-b:34px}' });
    const safe = await bar(), f2 = await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); const sc = document.querySelector('.tabbar a.scan').getBoundingClientRect(), f = document.querySelector('#sResults .sfoot').getBoundingClientRect(), a = document.querySelector('.tabbar a[data-tab="search"]').getBoundingClientRect(); return { foot: Math.round(f.bottom), scanTop: Math.round(sc.top), tabBottom: Math.round(innerHeight - a.bottom) }; });
    ok(name + ': safe area — the declared inset is env(safe-area-inset-bottom) and the bar pads by it', await page.evaluate(async () => { const t = await (await fetch(location.pathname)).text(); return /--safe-b:\s*env\(safe-area-inset-bottom/.test(t) && /\.tabbar\{[^}]*padding-bottom:\s*var\(--safe-b\)/.test(t.replace(/\n\s*/g, '')); }));
    ok(name + ': safe area 34 px — bar 34 px taller, tabs kept clear of the inset, round button still centred on the bar\'s top edge, content still ends above it', Math.abs(safe.nav.h - base.nav.h - 34) < 0.6 && f2.tabBottom === 34 && Math.abs(safe.scan.cy - safe.nav.top) < 1.6 && f2.foot <= f2.scanTop, JSON.stringify([base.nav, safe.nav, f2]));
    ok(name + ': no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
    ok(name + ': no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
    await browser.close();
  }
  finish('tL1');
})();
