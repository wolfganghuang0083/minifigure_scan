  /* ---------- J. catalogue details shown on the result card itself (year, theme, sets, number, parts checklist), colours ---------- */
  {
  reset();
  const { execFileSync } = require('child_process');
  const will = item('st003', 'Will Byers', 0.87, { category: 'Stranger Things' });
  const dustin = item('st004', 'Dustin Henderson', 0.61, { category: 'Stranger Things' });
  const mike = item('st005', 'Mike Wheeler', 0.9, { category: 'Stranger Things' });
  const manySets = []; for (let i = 0; i < 11; i++) manySets.push(['7580' + i + '-1', i === 9 ? '' : 'Set Number ' + i, i === 10 ? 0 : 2010 + i, i === 2 ? 2 : 1]);
  const shard = {
    colors: { '4': 'Red', '73': 'Medium Blue', '28': 'Dark Tan' },
    parts: { 'hair1': 'Hair Short Tousled', '3626c': 'Head with Worried Face', '973c01': 'Torso Jacket <img src=x onerror=window.__x=1>', '970c00': 'Hips and Legs' },
    figs: {
      st003: { rb: 'fig-003509', name: 'Will Byers', year: 2019, theme: 'Stranger Things', nsets: 1,
        parts: [['hair1', '28', 1, 'parts/elements/6258.jpg'], ['3626c', '73', 1, 'parts/ldraw/73/3626c.png'], ['973c01', '4', 1, 'parts/elements/1.jpg'], ['970c00', '73', 2, '']],
        sets: [['75810-1', 'The Upside Down', 2019, 1]] },
      st005: { rb: 'fig-003511', name: 'Mike Wheeler, Dark Blue Jacket', year: 2019, theme: 'Stranger Things', nsets: 13, parts: [['hair1', '28', 1, '']], sets: manySets },
      st009: { rb: 'javascript:alert(1)//fig-9', name: 'x', img: 'https://evil.example/fig.png', year: 99999, theme: '<b>T</b>', nsets: 'many',
        parts: [['p"><script>window.__x=2</script>', '4', -5, '../../evil.png'], ['q', '4', 1, 'https://evil.example/a.png'], 'junk', ['q', '4', 1, ''], ['__proto__', '4', 1, '']],
        sets: ['junk', ['<i>S</i>-1', '<u>N</u>', 'x', 5], ['', 'no number', 2000, 1]] }
    }
  };
  const useCat = () => { cat.mode = 'on'; cat.files = { 'fig/st-0.json': shard }; };
  const LOADING = '查詢年份、套組和零件清單…', ABSENT = '目錄裡還沒有這一款的年份、套組和零件清單。', TROUBLE = '讀不到年份、套組和零件清單，可能是網路不穩。再試一次';
  const WILL_KV = '年份=2019|主題=Stranger Things|套組=1 個|編號=st003';

  // the suite runs in parts: one that stops half-way is reported as such and the next one still runs. Its browser contexts are closed however it ends
  const open = [];
  const mkJ = async opts => { const c = await mk(opts); open.push(c); const np = c.newPage.bind(c); c.newPage = async () => { const p = await np(); p.setDefaultTimeout(12000); watch(p); return p; }; return c; };
  const part = async (name, fn) => {
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return;      // ONLY=<regex> runs just the parts whose name matches (for working on one of them)
    let err = '';
    reset();
    try { await fn(); } catch (e) { err = String((e && e.message) || e).split('\n')[0]; }
    ok('J [' + name + '] ran to its end', !err, err);
    while (open.length) await open.pop().close().catch(() => {});
    reset();
  };

  // every state the details block goes through is written down, also the ones that last a moment: none (no card), card (card without the block), msg:<one-liner>, full
  const spy = page => page.evaluate(() => {
    const box = document.querySelector('#results'); window.__seen = [];
    const look = () => { const m = box.querySelector('.match'), d = box.querySelector('.detail'), msg = d && d.querySelector('.dmsg');
      const s = !m ? 'none' : !d ? 'card' : msg ? 'msg:' + msg.textContent.trim() : 'full';
      if (window.__seen[window.__seen.length - 1] !== s) window.__seen.push(s); };
    if (window.__spy) window.__spy.disconnect();
    window.__spy = new MutationObserver(look); window.__spy.observe(box, { childList: true, subtree: true, characterData: true });
  });
  const seen = page => page.evaluate(() => (window.__seen || ['spy not installed']).filter(s => s !== 'none').join(' > '));
  // the rows of the little table: 年份=2019|主題=…|編號=st003
  const kv = page => page.evaluate(() => Array.from(document.querySelectorAll('#results .detail .dkv dt')).map(dt => { const dd = dt.nextElementSibling, m = dd && dd.querySelector('.mono'); return dt.textContent + '=' + (m ? m.textContent : dd ? dd.textContent : '?'); }).join('|'));
  const head = page => page.evaluate(() => (document.querySelector('#results #partsHead') || {}).textContent || '');
  const block = page => page.evaluate(() => { const d = document.querySelector('#results .detail'); return d ? d.textContent.trim() + '|' + d.querySelectorAll('button, dl, ul, h3').length : 'no block'; });      // the one-line states: text|how many controls and lists
  const cnts = page => page.evaluate(() => Array.from(document.querySelectorAll('#results .detail .cnt')).map(e => e.textContent + (e.classList.contains('done') ? '*' : '')).join());
  const stored = page => page.evaluate(() => localStorage.getItem('mfs.build'));
  const focusOf = page => page.evaluate(() => { const a = document.activeElement; return !a || a === document.body ? 'none' : a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + (a.dataset.i != null ? ':' + a.dataset.i : '') + ']' : ''); });
  // where things are on screen (selectors inside #results); the scroll position comes first
  const tops = (page, sels) => page.evaluate(list => [Math.round(scrollY)].concat(list.map(s => { const e = document.querySelector('#results ' + s); if (!e) return s + ':missing'; const r = e.getBoundingClientRect(); return Math.round(r.left) + '/' + Math.round(r.top) + '/' + Math.round(r.width) + 'x' + Math.round(r.height); })).join(' '), sels);
  // ABOVE: what comes before the details on the card. The long note under the 查行情 links (.market-note) now ends the card, after the details: it is carried down when they arrive or grow
  const ABOVE = ['.match h2', '.match [data-act="add"]', '.match .row a', '.twrow', '.twrow .btn', '.market a', '.market a:last-child'];
  const NOTE = ['.market-note'];
  const BELOW = ['.alt [data-act="add"]', '[data-act="retake"]'];
  const INSIDE = ['.dkv', '[data-act="copy"]', '.cnt[data-i="0"]', '.cnt[data-i="3"]', '[data-act="part-all"]', '#setsHead', '.slist a'];
  const ALL = ABOVE.concat(INSIDE, NOTE, BELOW);
  // the card from top to bottom, and where the 查行情 links, the details and the note sit (to a tenth of a pixel)
  const lay = page => page.evaluate(() => { const card = document.querySelector('#results .match'); if (!card) return { order: 'no card' };
    const q = s => card.querySelector(':scope > ' + s), r = e => e ? e.getBoundingClientRect() : null, t = v => Math.round(v * 10) / 10, mk = r(q('.market')), d = r(q('.detail')), n = r(q('.market-note'));
    return { order: Array.from(card.children).map(e => e.className.replace(/ /g, '.') || e.tagName.toLowerCase()).join(' > '), gap: parseFloat(getComputedStyle(card).rowGap), y: Math.round(scrollY),
      mB: mk ? t(mk.bottom) : null, dT: d ? t(d.top) : null, dB: d ? t(d.bottom) : null, dH: d ? t(d.height) : null, nT: n ? t(n.top) : null, nL: n ? t(n.left) : null, nW: n ? t(n.width) : null, nH: n ? t(n.height) : null }; });
  const CARD_FIG = 'thumb > div > row > twrow > market > detail > note.market-note';
  const near = (a, b) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 0.25;
  // the note sits right under the details (one grid gap below), the details under the links, and the note has not changed its own box
  const noteUnder = (l, l0) => near(l.nT - l.dB, l.gap) && l.dT > l.mB && l.gap > 0 && (!l0 || (near(l.nL, l0.nL) && near(l.nW, l0.nW) && near(l.nH, l0.nH)));
  // a row of the sets list, piece by piece: the whole text, the number and the arrow (both inside .mono), name, year and how many (plain text after it), the ending only a screen reader gets, and where the link goes
  const setRows = (page, from, to) => page.evaluate(([from, to]) => Array.from(document.querySelectorAll('#results .detail .slist li')).slice(from, to).map(li => {
    const a = li.querySelector('a'); if (!a || li.children.length !== 1 || li.textContent !== a.textContent) return 'not one link: ' + li.innerHTML;
    const mono = a.querySelector(':scope > .mono'), sr = a.querySelector(':scope > .sr-only'), box = e => e.getBoundingClientRect(), cs = sr && getComputedStyle(sr);
    const m = /^(\S+)(?: (↗))?$/.exec(mono ? mono.textContent : ''), plain = Array.from(a.childNodes).filter(n => n.nodeType === 3 || (n.nodeType === 1 && !n.className)).map(n => n.textContent).join(''), p = /^(?:\u3000(.+?))?(（\d{4}）)?(・內含 \d+ 個)?$/.exec(plain);
    const unseen = !!sr && cs.position === 'absolute' && cs.overflow === 'hidden' && box(sr).width <= 1 && box(sr).height <= 1;
    const whole = Math.abs(box(a).left - box(li).left) < 1 && Math.abs(box(a).width - box(li).width) < 1 && Math.abs(box(a).top - box(li).top) < 1 && Math.abs(box(a).height - box(li).height) < 1 && box(a).height >= 43.5;
    return [a.textContent, m ? m[1] : '?' + (mono ? mono.textContent : 'no .mono'), (m && m[2]) || '', p ? p[1] || '' : '?' + plain, (p && p[2]) || '', (p && p[3]) || '', sr ? sr.textContent + (unseen ? '' : ' (not hidden)') : '',
      a.getAttribute('href'), a.getAttribute('target') || '', a.getAttribute('rel') || '', a.className + (whole ? '' : ' (link is not the whole row)'), Array.from(a.children).filter(e => e.className).map(e => e.className).join('+')].join(' | ');
  }), [from || 0, to]);
  const rowOf = (text, num, arrow, name, year, qty, hidden, href, cls) => [text, num, arrow, name, year ? '（' + year + '）' : '', qty > 1 ? '・內含 ' + qty + ' 個' : '', hidden, href, arrow ? '_blank' : '', arrow ? 'noopener noreferrer' : '', cls, hidden ? 'mono+sr-only' : 'mono'].join(' | ');
  const rowText = (num, arrow, name, year, qty, hidden) => num + (arrow ? ' ↗' : '') + (name ? '\u3000' + name : '') + (year ? '（' + year + '）' : '') + (qty > 1 ? '・內含 ' + qty + ' 個' : '') + hidden;
  // a set row that leaves the app for BrickLink (catalogue without set files) or Rebrickable (a set the set files do not have), and one that stays in the app
  const BL_ROW = (num, name, year, qty) => rowOf(rowText(num, true, name, year, qty, '（在新分頁開啟 BrickLink）'), num, '↗', name, year, qty, '（在新分頁開啟 BrickLink）', 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=' + encodeURIComponent(num), 'sx');
  const RB_ROW = (num, name, year, qty) => rowOf(rowText(num, true, name, year, qty, '（在新分頁開啟 Rebrickable）'), num, '↗', name, year, qty, '（在新分頁開啟 Rebrickable）', 'https://rebrickable.com/sets/' + num + '/', 'sx');
  const APP_ROW = (num, name, year, qty) => rowOf(rowText(num, false, name, year, qty, ''), num, '', name, year, qty, '', '#find=' + encodeURIComponent(num.toLowerCase()), 'sl');
  // what the live region for screen readers says from now on (it is emptied and filled again for each message)
  const hear = page => page.evaluate(() => { window.__said = []; window.__saidAt = []; const el = document.querySelector('#sr'); if (window.__hear) window.__hear.disconnect();
    window.__hear = new MutationObserver(() => { const t = el.textContent; if (t) { window.__said.push(t); window.__saidAt.push(Math.round(performance.now())); } }); window.__hear.observe(el, { childList: true, characterData: true, subtree: true }); });
  const said = page => page.evaluate(() => (window.__said || ['not listening']).join(' > '));
  const saidAt = page => page.evaluate(() => window.__saidAt || []);      // when each of those messages was put into the live region (ms on the page's clock)
  // waits until the live region has said something since hear() (2 s at most), gives a second message a moment to follow, and returns everything
  const heard = async page => { await page.waitForFunction(() => window.__said && window.__said.length > 0, null, { timeout: 2000 }).catch(() => {}); await page.waitForTimeout(150); return said(page); };
  const srOk = page => page.evaluate(() => { const el = document.querySelector('#sr'); return !!el && el.getAttribute('aria-live') === 'polite' && el.getAttribute('role') === 'status'; });
  const state = page => page.evaluate(() => ({ hash: location.hash, title: document.querySelector('#viewTitle').textContent, shown: Array.from(document.querySelectorAll('main > section')).filter(s => !s.hidden).map(s => s.id).join(),
    finding: document.querySelector('#view-scan').classList.contains('finding'), dlg: Array.from(document.querySelectorAll('dialog[open]')).map(d => d.id).join(), head: (document.querySelector('#resHead') || {}).textContent || '',
    typed: !!document.querySelector('#results .match.typed'), rows: document.querySelectorAll('#results .detail .plist li').length,
    photo: document.querySelector('#stage').dataset.state + ':' + (document.querySelector('#shotImg').getAttribute('src') || '').slice(0, 5) }));
  const details = (page, ms) => page.waitForSelector('#results .detail .dkv', { timeout: ms || 6000 }).catch(() => {});       // a missing block is for the checks to report, not a reason to stop
  const noToast = async page => { await page.locator('#toast').click().catch(() => {}); await page.waitForTimeout(450); };

  // --- A. figure with catalogue data: what the block says. The catalogue answers within the time the card waits for it
  await part('details on the card', async () => {
    const x = await mkJ({ hasTouch: true, permissions: ['camera', 'clipboard-read', 'clipboard-write'] }); const q = await x.newPage();
    useCat(); cat.delay = 700; fakeItems = [will, dustin];
    await openScan(q); await spy(q); await scanBy(q, () => pick(q));
    const first = await seen(q);
    ok('J the card appears complete: the details are in its first render and no 查詢… line is ever shown', first === 'full', first);
    await details(q);
    ok('J details: year, theme, sets and number, in that order; no Rebrickable 名稱 row when the catalogue name is the same', await kv(q) === WILL_KV, await kv(q));
    const info = await q.evaluate(() => { const card = document.querySelector('#results .match'), d = card && card.querySelector('.detail'); if (!d) return { none: true };
      const all = s => Array.from(d.querySelectorAll(s)), note = d.querySelector(':scope > p.help:last-child'), mn = card.querySelector(':scope > .market-note'), mk = card.querySelector(':scope > .market'), cb = d.querySelector('[data-act="copy"]'); return {
      // the 查行情 links, then the details, then the long note, which is the last thing on the card
      seq: !!mk && !!mn && d.previousElementSibling === mk && d.nextElementSibling === mn && card.lastElementChild === mn,
      under: !!mk && !!mn && d.getBoundingClientRect().top >= mk.getBoundingClientRect().bottom && mn.getBoundingClientRect().top >= d.getBoundingClientRect().bottom && mn.getClientRects().length > 0,
      mkLinks: mk ? mk.querySelectorAll('a').length : 0, noteText: mn ? mn.textContent : '',
      vis: all('.dkv dd, .plist li, .slist li').length === 9 && all('.dkv dd, .plist li, .slist li').every(e => e.getClientRects().length > 0 && e.getBoundingClientRect().height > 0) && !d.closest('details, dialog, [hidden]'),
      openers: document.querySelectorAll('#results [data-act="info"]').length, dlg: document.querySelectorAll('dialog[open]').length,
      parts: all('.plist li').map(li => ['.nm', '.sub', '.cnt'].map(s => (li.querySelector(s) || {}).textContent).join(' / ')).join(' ; '),
      imgs: all('.plist img').map(i => i.getAttribute('src')).join(' '), ph: all('.plist .thumb.ph').length,
      credit: note ? Array.from(note.querySelectorAll('a')).map(a => a.getAttribute('href')).join(' ') : '', help: note ? note.textContent : '', x: window.__x, h3: all('h3').map(h => h.textContent).join('|'),
      price: document.querySelectorAll('#results .match .market a[href="https://www.bricklink.com/v2/catalog/catalogitem.page?M=st003#T=P"]').length, priceIn: all('a[href*="#T=P"]').length,
      copy: cb ? cb.dataset.v + '|' + cb.textContent + '|' + ((cb.closest('dd') || {}).previousElementSibling || {}).textContent : 'no copy button',
      sel: (() => { const m = d.querySelector('.dkv .mono'); return m ? getComputedStyle(m).userSelect : 'no number'; })()
    }; });
    const layA = await lay(q);
    ok('J details sit on the card itself, right after the 查行情 links and before the long note that now ends the card, and are visible without opening anything', layA.order === CARD_FIG && info.seq && info.under && noteUnder(layA) && info.mkLinks >= 2 && /成交價/.test(info.noteText) && info.vis && info.openers === 0 && info.dlg === 0,
      layA.order + ' ' + JSON.stringify({ none: info.none, seq: info.seq, under: info.under, vis: info.vis, openers: info.openers, dlg: info.dlg, links: info.mkLinks, linksEnd: layA.mB, details: [layA.dT, layA.dB], note: layA.nT, gap: layA.gap }));
    ok('J details: parts in order with colour, number and how many are needed', info.parts === 'Hair Short Tousled / Dark Tan・hair1 / 0／1 ; Head with Worried Face / Medium Blue・3626c / 0／1 ; Torso Jacket <img src=x onerror=window.__x=1> / Red・973c01 / 0／1 ; Hips and Legs / Medium Blue・970c00・要 2 個 / 0／2', info.parts);
    ok('J details: part images come from the catalogue host, a missing one shows a placeholder', info.imgs === 'https://cdn.rebrickable.com/media/parts/elements/6258.jpg https://cdn.rebrickable.com/media/thumbs/parts/ldraw/73/3626c.png/250x250p.jpg https://cdn.rebrickable.com/media/parts/elements/1.jpg' && info.ph === 1, info.imgs + ' ph ' + info.ph);
    const rowsA = await setRows(q);
    ok('J details: the set row is one link to BrickLink that opens in a new tab: number and arrow, then name and year, then an ending only screen readers get (this catalogue has no set files)',
      rowsA.length === 1 && rowsA[0] === BL_ROW('75810-1', 'The Upside Down', 2019, 1) && rowsA[0].indexOf('75810-1 ↗\u3000The Upside Down（2019）（在新分頁開啟 BrickLink） | 75810-1 | ↗ | The Upside Down | （2019） |  | （在新分頁開啟 BrickLink） | https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1 | _blank | noopener noreferrer | sx | mono+sr-only') === 0 && info.h3 === '零件清單（已有 0／5）|出現在這些套組（1）', rowsA.join(' ;; ') + ' ' + info.h3);
    ok('J details: source credited with a link and date; the price link stays in the 查行情 section', /rebrickable\.com\/minifigs\/fig-003509\//.test(info.credit) && !/bricklink/.test(info.credit) && /2026-12-24/.test(info.help) && /不含價格/.test(info.help) && info.price === 1 && info.priceIn === 0, info.credit + ' ' + info.help + ' ' + info.price + '/' + info.priceIn);
    ok('J details: markup in catalogue text is shown as text', !info.none && info.x === undefined && await q.locator('#results .detail img[src="x"]').count() === 0);
    ok('J checklist heading shows the progress', await head(q) === '零件清單（已有 0／5）', await head(q));
    ok('J only the shard for this figure was fetched', cat.hits.filter(h => /^(fig|set)\//.test(h)).join() === 'fig/st-0.json', cat.hits.join());
    ok('J BrickLink link is labelled as such', /到 BrickLink 看/.test(await q.locator('.match .row').first().textContent()));
    await q.screenshot({ path: path.join(OUT, 'j1-detail-390.png'), fullPage: true });
    // the number with its copy button
    await q.click('#results .detail [data-act="copy"]'); await q.waitForTimeout(250);
    const clip = await q.evaluate(() => navigator.clipboard.readText().catch(e => 'ERR ' + e.message));
    ok('J number row has a copy button that copies the number and says so', info.copy === 'st003|複製編號 st003|編號' && clip === 'st003' && /^已複製 st003$/.test(await q.locator('#toastMsg').textContent()) && await q.locator('#toast.on').count() === 1, info.copy + ' clip=' + clip + ' toast=' + await q.locator('#toastMsg').textContent());
    await noToast(q);
    await q.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }));       // what a page served without https gets
    await q.click('#results .detail [data-act="copy"]'); await q.waitForTimeout(250);
    ok('J copy: where the browser will not let the page copy, it says to copy by hand, and the number can be selected', /長按編號自己複製/.test(await q.locator('#toastMsg').textContent()) && await q.locator('#toast.on').count() === 1 && info.sel !== 'none', await q.locator('#toastMsg').textContent() + ' user-select ' + info.sel);
  });

  // --- B. the parts checklist
  await part('parts checklist', async () => {
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage();
    useCat(); fakeItems = [will, dustin];
    await openScan(q);
    // a catalogue that answers at once must not slow the card down (the wait is only for a slow one)
    let quickest = 1e9;
    for (let i = 0; i < 3 && quickest >= 1200; i++) {
      if (i) await q.click('[data-act="retake"]');
      const n0 = reqs.length; await pick(q); while (reqs.length === n0) await q.waitForTimeout(15);
      const tReq = Date.now(); await q.waitForSelector('#resHead'); quickest = Math.min(quickest, Date.now() - tReq);
    }
    ok('J a catalogue that answers at once does not hold the card back', quickest < 1200 && await kv(q) === WILL_KV, quickest + ' ms from the recognition request to the card');
    await details(q);
    await q.locator('.cnt').nth(0).scrollIntoViewIfNeeded();
    const t0 = await tops(q, ALL);
    await q.waitForTimeout(200); await hear(q);                 // the scan's own announcement is out by now
    await q.locator('.cnt').nth(0).click(); await q.waitForTimeout(100);
    const c1 = await q.evaluate(() => { const c = document.querySelectorAll('#results .detail .cnt')[0], pn = document.querySelector('[data-act="part-none"]'); return c ? { t: c.textContent, done: c.classList.contains('done'), h: (document.querySelector('#partsHead') || {}).textContent, f: document.activeElement === c, label: c.getAttribute('aria-label'), st: localStorage.getItem('mfs.build'), none: !pn || pn.disabled } : {}; });
    ok('J checklist: one tap marks a part as owned', c1.t === '1／1' && c1.done && c1.h === '零件清單（已有 1／5）' && /^Hair Short Tousled（Dark Tan）：已有 1 個，需要 1 個。按一下歸零$/.test(c1.label) && c1.st === '{"st003":{"hair1|28":1}}' && !c1.none, JSON.stringify(c1));
    const t1 = await tops(q, ALL);
    ok('J checklist: focus stays on the counter that was tapped, and nothing on the page moves or scrolls', c1.f && t0 === t1 && !/missing/.test(t0), 'focus ' + await focusOf(q) + ' :: ' + t0 + ' -> ' + t1);
    const say1 = await heard(q);
    ok('J checklist: a tap on a counter tells a screen reader the new total, 零件已有 1／5 (once, in the polite status region)', say1 === '零件已有 1／5' && await srOk(q), 'announced: "' + say1 + '"');
    await q.locator('.cnt').nth(0).click(); await q.waitForTimeout(100);
    ok('J checklist: tapping again clears it and removes the stored entry', await cnts(q) === '0／1,0／1,0／1,0／2' && await stored(q) === '{}' && await focusOf(q) === 'BUTTON[part-have:0]', await cnts(q) + ' ' + await stored(q) + ' ' + await focusOf(q));
    const seq = [];
    for (let i = 0; i < 3; i++) { await q.locator('.cnt').nth(3).click(); await q.waitForTimeout(80); seq.push(await q.locator('.cnt').nth(3).textContent()); }
    ok('J checklist: a part needed twice counts 1, 2, then back to 0', seq.join() === '1／2,2／2,0／2', seq.join());
    // counting quickly: the taps come one right after the other, none of them may be swallowed
    await q.locator('.cnt').nth(3).fastClick(); await q.locator('.cnt').nth(3).fastClick(); await q.waitForTimeout(80);
    const quick = await q.locator('.cnt').nth(3).textContent() + ' ' + await stored(q);
    ok('J checklist: two quick taps on the same counter both count', quick === '2／2 {"st003":{"970c00|73":2}}', quick);
    await q.locator('.cnt').nth(3).click(); await q.waitForTimeout(80);
    await q.waitForTimeout(200); await hear(q);
    await q.click('[data-act="part-all"]'); await q.waitForTimeout(120);
    const c2 = await q.evaluate(() => ({ h: (document.querySelector('#partsHead') || {}).textContent, all: (document.querySelector('[data-act="part-all"]') || {}).disabled, f: document.activeElement && document.activeElement.dataset.act, done: document.querySelectorAll('.cnt.done').length, st: localStorage.getItem('mfs.build') }));
    ok('J checklist: 全部都有 fills everything and moves focus to the other button', /已有 5／5/.test(c2.h) && c2.all === true && c2.f === 'part-none' && c2.done === 4 && c2.st === '{"st003":{"hair1|28":1,"3626c|73":1,"973c01|4":1,"970c00|73":2}}', JSON.stringify(c2));
    const sayAll = await heard(q);
    ok('J checklist: 全部都有 announces 零件已有 5／5', sayAll === '零件已有 5／5', 'announced: "' + sayAll + '"');
    const tt = await q.evaluate(() => Array.from(document.querySelectorAll('#results .detail button')).filter(e => e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5).map(e => e.dataset.act).join());
    ok('J details: every button in the block is at least 44px', tt === '' && await q.locator('#results .detail button').count() === 7, tt + ' of ' + await q.locator('#results .detail button').count());
    await q.reload(); await spy(q); await scanBy(q, () => pick(q));
    ok('J progress survives a reload and is there in the first render', /已有 5／5/.test(await head(q)) && await cnts(q) === '1／1*,1／1*,1／1*,2／2*' && await seen(q) === 'full', await head(q) + ' ' + await cnts(q) + ' ' + await seen(q));
    await q.waitForTimeout(200); await hear(q);
    await q.click('[data-act="part-none"]'); await q.waitForTimeout(120);
    const sayNone = await heard(q);
    ok('J checklist: 全部歸零 announces 零件已有 0／5', sayNone === '零件已有 0／5', 'announced: "' + sayNone + '"');
    ok('J checklist: 全部歸零 empties it and moves focus to the other button', /已有 0／5/.test(await head(q)) && await stored(q) === '{}' && await focusOf(q) === 'BUTTON[part-all]' && await cnts(q) === '0／1,0／1,0／1,0／2', await head(q) + ' ' + await stored(q) + ' ' + await focusOf(q));
  });

  // --- C. progress changed by another tab; progress the browser will not store
  await part('other tab, failed save', async () => {
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage();
    useCat(); fakeItems = [will, dustin];
    await openScan(q); await scanBy(q, () => pick(q)); await details(q);
    const b = await x.newPage(); await openScan(b);
    await q.bringToFront(); await q.locator('.cnt').nth(1).focus();
    const s0 = await tops(q, ALL);
    await b.evaluate(() => localStorage.setItem('mfs.build', JSON.stringify({ st003: { 'hair1|28': 1, '970c00|73': 2 } })));
    await q.waitForFunction(() => /3／5/.test((document.querySelector('#partsHead') || {}).textContent || ''), null, { timeout: 5000 }).catch(() => {});
    const ev = await q.evaluate(() => ({ h: (document.querySelector('#partsHead') || {}).textContent, none: (document.querySelector('[data-act="part-none"]') || {}).disabled, all: (document.querySelector('[data-act="part-all"]') || {}).disabled }));
    ok('J progress changed in another tab shows up here without a reload', ev.h === '零件清單（已有 3／5）' && await cnts(q) === '1／1*,0／1,0／1,2／2*' && ev.none === false && ev.all === false, JSON.stringify(ev) + ' ' + await cnts(q));
    ok('J the change from the other tab leaves focus on the same counter and does not move the page', await focusOf(q) === 'BUTTON[part-have:1]' && s0 === await tops(q, ALL) && !/missing/.test(s0), await focusOf(q) + ' :: ' + s0 + ' -> ' + await tops(q, ALL));
    await q.locator('.cnt').nth(1).click(); await q.waitForTimeout(100);
    ok('J a tick here is added to what the other tab stored', await stored(q) === '{"st003":{"hair1|28":1,"970c00|73":2,"3626c|73":1}}' && /已有 4／5/.test(await head(q)), await stored(q));
    await b.close();
    // the browser refuses to store the progress
    await q.locator('.cnt').nth(2).scrollIntoViewIfNeeded();
    const f0 = await tops(q, ALL);
    await q.evaluate(() => { const o = Storage.prototype.setItem; window.__setItem = o; Storage.prototype.setItem = function (k, v) { if (k === 'mfs.build') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; });
    await q.waitForTimeout(200); await hear(q);
    await q.locator('.cnt').nth(2).click(); await q.waitForTimeout(150);
    const sayLost = await heard(q);
    ok('J a tick that could not be stored: a screen reader is told the total and that it was not saved (零件已有 5／5。進度沒有存成功)', sayLost === '零件已有 5／5。進度沒有存成功', 'announced: "' + sayLost + '"');
    const al = await q.evaluate(() => Array.from(document.querySelectorAll('#results .detail [role="alert"]')).map(e => e.textContent + (e.getClientRects().length ? '' : ' (hidden)')).join('|'));
    ok('J a tick that could not be stored says so right in the list, and still counts on screen', /^進度沒有存成功[^|]*$/.test(al) && !/hidden/.test(al) && await cnts(q) === '1／1*,1／1*,1／1*,2／2*' && /已有 5／5/.test(await head(q)) && await stored(q) === '{"st003":{"hair1|28":1,"970c00|73":2,"3626c|73":1}}', al + ' ' + await cnts(q) + ' ' + await stored(q));
    ok('J the warning takes the place of the hint: counters and everything else stay where they were, focus too', f0 === await tops(q, ALL) && !/missing/.test(f0) && await focusOf(q) === 'BUTTON[part-have:2]', await focusOf(q) + ' :: ' + f0 + ' -> ' + await tops(q, ALL));
    await q.evaluate(() => { Storage.prototype.setItem = window.__setItem; });
    await q.locator('.cnt').nth(2).click(); await q.waitForTimeout(150);
    ok('J once storing works again the warning goes away', await q.locator('#results .detail [role="alert"]').count() === 0 && await stored(q) === '{"st003":{"hair1|28":1,"970c00|73":2,"3626c|73":1}}' && f0 === await tops(q, ALL), await stored(q));
  });

  // --- D. the edit window: its slot at the bottom leads to the full details of that number
  await part('edit window and its way to the details', async () => {
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage();
    useCat(); fakeItems = [will, dustin];
    await openScan(q); await scanBy(q, () => pick(q)); await details(q);
    await q.locator('.cnt').nth(0).click(); await q.waitForTimeout(100);
    ok('J no edit shortcut before the item is in the collection', await q.locator('.match [data-act="edit"]').count() === 0);
    await q.click('.match [data-act="add"]'); await q.waitForTimeout(200);
    ok('J adding to the collection keeps the details and the progress on the card', await kv(q) === WILL_KV && await cnts(q) === '1／1*,0／1,0／1,0／2' && await q.locator('#results .detail .plist li').count() === 4, await kv(q) + ' ' + await cnts(q));
    await noToast(q);
    await q.click('.alt [data-act="add"]'); await q.waitForTimeout(200); await noToast(q);       // Dustin: a number the catalogue does not have
    await q.click('.match [data-act="edit"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
    const slot = () => q.evaluate(() => { const s = document.querySelector('#iInfo'), b = s.querySelector('button'), sv = document.querySelector('#formItem button[type="submit"]'); return (s.hidden ? 'hidden' : 'shown') + '|' + s.textContent + '|' + (b ? b.dataset.act : 'no button') + '|' + s.getBoundingClientRect().height + '|save@' + Math.round(sv.getBoundingClientRect().top); });
    const slot1 = await slot();
    ok('J edit window opened from the result card offers 看完整資料與開價', /^shown\|看完整資料與開價\|info-row\|44\|/.test(slot1), slot1);
    await q.selectOption('#iCond', 'N'); await q.fill('#iPrice', '840.47'); await q.fill('#iNote', '附展示架');
    await q.click('#iInfo [data-act="info-row"]'); await q.waitForTimeout(700);
    const nav1 = await state(q);
    ok('J 看完整資料與開價 closes the edit window and shows that number as a look-up, details included', nav1.hash === '#find=st003' && nav1.title === '查編號' && nav1.dlg === '' && nav1.typed && nav1.finding && nav1.rows === 4 && await kv(q) === WILL_KV && await cnts(q) === '1／1*,0／1,0／1,0／2', JSON.stringify(nav1) + ' ' + await kv(q) + ' ' + await cnts(q));
    const rowA = await q.evaluate(() => (JSON.parse(localStorage.getItem('mfs.collection')) || []).filter(r => r.id === 'st003')[0] || {});
    await q.goBack(); await q.waitForTimeout(600);
    const nav2 = await state(q);
    ok('J Back from that look-up returns to the scanned result with its photo and details', nav2.head === '最可能的結果' && !nav2.typed && !nav2.finding && nav2.title === '掃描' && nav2.photo === 'shot:blob:' && nav2.rows === 4, JSON.stringify(nav2));
    await q.click('.match [data-act="edit"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
    const again = { cond: await q.inputValue('#iCond'), price: await q.inputValue('#iPrice'), note: await q.inputValue('#iNote') };
    // what was typed must survive one way or another: stored when the window closed, or still in the fields when it is opened again
    ok('J 看完整資料與開價 does not throw away what was typed in the edit window', (rowA.cond === 'N' && rowA.price === 840.47 && rowA.note === '附展示架') || (again.cond === 'N' && again.price === '840.47' && again.note === '附展示架'), 'stored ' + JSON.stringify({ cond: rowA.cond, price: rowA.price, note: rowA.note }) + ' reopened ' + JSON.stringify(again));
    await q.selectOption('#iCond', 'N'); await q.fill('#iPrice', '840.47'); await q.fill('#iNote', '附展示架');
    await q.click('#formItem button[type="submit"]'); await q.waitForTimeout(450);
    const row = await q.evaluate(() => (JSON.parse(localStorage.getItem('mfs.collection')) || []).filter(r => r.id === 'st003')[0] || {});
    ok('J condition, price and note saved from the scan screen', row.cond === 'N' && row.price === 840.47 && row.note === '附展示架' && row.qty === 1 && await q.evaluate(() => document.activeElement && document.activeElement.dataset.act === 'edit'), JSON.stringify(row));
    // from the collection
    await noToast(q);
    await q.click('a[data-tab="collection"]'); await q.waitForSelector('.grid .item');
    await q.click('.item .open[data-key="fig:st003"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
    ok('J edit window from the collection offers 看完整資料與開價 too', /^shown\|看完整資料與開價\|info-row\|44\|/.test(await slot()), await slot());
    await q.click('#iInfo [data-act="info-row"]'); await q.waitForTimeout(700);
    const nav3 = await state(q);
    ok('J from the collection it opens the look-up of that number on the scan screen', nav3.hash === '#find=st003' && nav3.shown === 'view-scan' && nav3.title === '查編號' && nav3.dlg === '' && nav3.typed && nav3.rows === 4, JSON.stringify(nav3));
    await q.locator('.cnt').nth(2).click(); await q.waitForTimeout(100);
    ok('J checklist works on a looked-up number as well', /已有 2／5/.test(await head(q)) && await stored(q) === '{"st003":{"hair1|28":1,"973c01|4":1}}' && await focusOf(q) === 'BUTTON[part-have:2]', await head(q) + ' ' + await stored(q) + ' ' + await focusOf(q));
    await q.goBack(); await q.waitForTimeout(600);
    const nav4 = await state(q);
    ok('J Back from there returns to the collection', nav4.hash === '#collection' && nav4.shown === 'view-collection' && nav4.title === '收藏' && await q.locator('.grid .item').count() === 2, JSON.stringify(nav4));
    // the slot before the catalogue has answered, for a number it does not have, and when it cannot be read
    cat.delay = 1500; await q.reload(); await q.waitForSelector('.grid .item');
    await q.click('.item .open[data-key="fig:st003"]'); await q.waitForSelector('#dlgItem[open]');
    const cold0 = await slot(); await q.waitForSelector('#iInfo [data-act="info-row"]', { timeout: 6000 }).catch(() => {}); const cold1 = await slot();
    ok('J edit window after a reload: the slot says 查詢… then offers the button, and 儲存 above it does not move', /^shown\|查詢目錄資料…\|no button\|44\|/.test(cold0) && /^shown\|看完整資料與開價\|info-row\|44\|/.test(cold1) && cold0.split('|')[4] === cold1.split('|')[4], cold0 + ' -> ' + cold1);
    await q.click('#dlgItem [data-act="close-dlg"]'); await q.waitForTimeout(450);
    await q.click('.item .open[data-key="fig:st004"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
    ok('J edit window for a number the catalogue does not have: says so, no button', /^shown\|目錄裡沒有這一款的資料。\|no button\|44\|/.test(await slot()), await slot());
    await q.click('#dlgItem [data-act="close-dlg"]'); await q.waitForTimeout(450);
    cat.mode = 'fail'; cat.delay = 0; await q.reload(); await q.waitForSelector('.grid .item');
    await q.click('.item .open[data-key="fig:st003"]'); await q.waitForSelector('#dlgItem[open]');
    await q.waitForFunction(() => /讀不到/.test(document.querySelector('#iInfo').textContent), null, { timeout: 6000 }).catch(() => {});
    ok('J edit window when the catalogue cannot be read: says so, no button', /^shown\|讀不到目錄資料，可能是網路不穩。\|no button\|44\|/.test(await slot()), await slot());
    await q.waitForTimeout(450); await q.click('#dlgItem [data-act="close-dlg"]'); await q.waitForTimeout(450);
    await q.click('[data-act="manual"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
    ok('J manual entry has no details slot', await q.evaluate(() => document.querySelector('#iInfo').hidden));
    await q.click('#dlgItem [data-act="close-dlg"]'); await q.waitForTimeout(450);
    // wipe clears the progress
    await q.click('[data-act="settings"]'); await q.click('[data-act="wipe"]');
    ok('J wipe prompt mentions the checklist', /零件清單進度/.test(await q.locator('#askMsg').textContent()));
    await askClick(q, 0); await q.waitForLoadState('load'); await q.waitForTimeout(300);
    ok('J wipe removes the checklist progress', await q.evaluate(() => Object.keys(localStorage).filter(k => k.indexOf('mfs.') === 0).length) === 0);
  });

  // --- D2. the edit window of a collection row: what the button is called, and rows whose number is written another way
  await part('edit window: the price switch and numbers written another way', async () => {
    useCat(); cat.meta = { figs: 3, files: 2, sets: 1, source: 'Rebrickable', updated: '2026-12-24' };
    cat.files['fig/sw-2.json'] = { colors: {}, parts: {}, figs: { sw0585: { rb: 'fig-000585', name: 'Rey', year: 2015, theme: 'Star Wars', nsets: 0, parts: [], sets: [] } } };
    cat.files['set/n-303.json'] = { sets: { '75810-1': { name: 'The Upside Down', year: 2019, theme: 'Stranger Things', np: 2287, nfigs: 1, figs: [['st003', 'Will Byers', 1, '']] } } };
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage();
    await q.goto(URL0 + '#collection'); await q.waitForSelector('[data-act="manual"]');
    // rows typed in by hand, the way people write the numbers
    const addRow = async (name, id, type) => { await q.click('[data-act="manual"]'); await q.waitForSelector('#dlgItem[open]'); await q.waitForTimeout(450);
      await q.fill('#iName', name); await q.fill('#iId', id); await q.selectOption('#iType', type); await q.click('#formItem button[type="submit"]'); await q.waitForTimeout(300); await noToast(q); };
    await addRow('Will', 'st003', 'fig'); await addRow('Upside Down box', '75810', 'set'); await addRow('Rey', 'sw585', 'fig'); await addRow('Nobody', 'sw999', 'fig');
    const keys = await q.evaluate(() => (JSON.parse(localStorage.getItem('mfs.collection')) || []).map(r => r.key).sort().join());
    const slotOf = async key => { await q.click('.item .open[data-key="' + key + '"]'); await q.waitForSelector('#dlgItem[open]');
      await q.waitForFunction(() => !/查詢/.test(document.querySelector('#iInfo').textContent), null, { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(450);
      return q.evaluate(() => { const s = document.querySelector('#iInfo'), b = s.querySelector('button'); return (s.hidden ? 'hidden' : 'shown') + '|' + s.textContent + '|' + (b ? b.dataset.act + '|' + Math.round(b.getBoundingClientRect().height) : 'no button'); }); };
    const shut = async () => { await q.click('#dlgItem [data-act="close-dlg"]'); await q.waitForTimeout(450); };
    const ON = 'shown|看完整資料與開價|info-row|44', OFF = 'shown|看完整資料|info-row|44';
    const on = {}; for (const k of ['fig:st003', 'set:75810', 'fig:sw585', 'fig:sw999']) { on[k] = await slotOf(k); await shut(); }
    ok('J edit window, price switch on: the button reads 看完整資料與開價', keys === 'fig:st003,fig:sw585,fig:sw999,set:75810' && on['fig:st003'] === ON && await q.evaluate(() => JSON.parse(localStorage.getItem('mfs.settings') || '{}').tw !== false), keys + ' ' + on['fig:st003']);
    ok('J edit window: a row saved as 75810 (the set is 75810-1) or sw585 (the figure is sw0585) gets the button too', on['set:75810'] === ON && on['fig:sw585'] === ON, '75810: ' + on['set:75810'] + ' ; sw585: ' + on['fig:sw585']);
    ok('J edit window: a number the catalogue has in no spelling still says so, without a button', on['fig:sw999'] === 'shown|目錄裡沒有這一款的資料。|no button', on['fig:sw999']);
    // the button of such a row opens the look-up under the catalogue's own number; nothing was edited, so the row is not rewritten
    const before = await q.evaluate(() => localStorage.getItem('mfs.collection'));
    const go = async key => { await q.click('.item .open[data-key="' + key + '"]'); await q.waitForSelector('#iInfo [data-act="info-row"]', { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(450);
      await q.click('#iInfo [data-act="info-row"]'); await q.waitForSelector('#results .match.typed', { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(400);
      const st = await state(q), card = await q.evaluate(() => ({ h2: (document.querySelector('#results .match h2') || {}).textContent, tags: Array.from(document.querySelectorAll('#results .match .meta .tag')).map(e => e.textContent).join('|'), box: document.querySelector('#findQ').value, toast: document.querySelector('#toast').classList.contains('on') }));
      await q.goBack(); await q.waitForTimeout(600);
      return { hash: st.hash, shown: st.shown, dlg: st.dlg, typed: st.typed, h2: card.h2, tags: card.tags, box: card.box, toast: card.toast, back: (await state(q)).hash }; };
    const g1 = await go('set:75810'), g2 = await go('fig:sw585');
    ok('J edit window: the button on the 75810 row opens the set as 75810-1, the one on the sw585 row the figure as sw0585; Back returns to the collection',
      g1.hash === '#find=75810-1' && g1.shown === 'view-scan' && g1.dlg === '' && g1.typed && g1.h2 === 'The Upside Down' && g1.tags === '75810-1|套組|Stranger Things' && g1.box === '75810-1' && g1.back === '#collection' &&
      g2.hash === '#find=sw0585' && g2.typed && g2.h2 === 'Rey' && g2.tags === 'sw0585|人偶|Star Wars' && g2.box === 'sw0585' && g2.back === '#collection', JSON.stringify(g1) + ' ' + JSON.stringify(g2));
    ok('J edit window: going to the full data from a window in which nothing was changed does not rewrite the row or say 已儲存', await q.evaluate(() => localStorage.getItem('mfs.collection')) === before && !g1.toast && !g2.toast, String(g1.toast) + '/' + String(g2.toast));
    // something that cannot be saved was typed: the window stays, says why, and nothing is opened
    await q.click('.item .open[data-key="set:75810"]'); await q.waitForSelector('#iInfo [data-act="info-row"]', { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(450);
    await q.fill('#iQty', '0'); await q.fill('#iNote', '盒損'); await q.click('#iInfo [data-act="info-row"]'); await q.waitForTimeout(500);
    const inv = await q.evaluate(() => ({ open: document.querySelector('#dlgItem').open, err: document.querySelector('#itemErr').hidden ? '' : document.querySelector('#itemErr').textContent, hash: location.hash, note: document.querySelector('#iNote').value, same: null }));
    inv.same = await q.evaluate(() => localStorage.getItem('mfs.collection')) === before;
    ok('J edit window: with a field that cannot be saved the button keeps the window open, says what is wrong and opens nothing', inv.open === true && inv.err === '數量要是 1 到 99999 的整數。' && inv.hash === '#collection' && inv.note === '盒損' && inv.same, JSON.stringify(inv));
    await q.fill('#iQty', '2'); await q.click('#iInfo [data-act="info-row"]'); await q.waitForSelector('#results .match.typed', { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(400);
    const fixed = await q.evaluate(() => { const r = (JSON.parse(localStorage.getItem('mfs.collection')) || []).filter(x => x.key === 'set:75810')[0] || {}; return { qty: r.qty, note: r.note, id: r.id, hash: location.hash, dlg: document.querySelectorAll('dialog[open]').length }; });
    ok('J edit window: once the field is put right the same button saves what was typed and opens the look-up', fixed.qty === 2 && fixed.note === '盒損' && fixed.id === '75810' && fixed.hash === '#find=75810-1' && fixed.dlg === 0, JSON.stringify(fixed));
    await q.goBack(); await q.waitForTimeout(600); await noToast(q);
    // the price switch off: the button no longer promises prices
    await q.click('[data-act="settings"]'); await q.waitForSelector('#dlgSettings[open]'); await q.waitForTimeout(450);
    await q.uncheck('#sTw'); await q.click('#formSettings button[type="submit"]'); await q.waitForTimeout(300); await noToast(q);
    const off = {}; for (const k of ['fig:st003', 'set:75810', 'fig:sw585']) { off[k] = await slotOf(k); await shut(); }
    ok('J edit window, price switch off: the button reads 看完整資料 (no 與開價), also on the rows whose number is written another way', await q.evaluate(() => JSON.parse(localStorage.getItem('mfs.settings') || '{}').tw === false) && off['fig:st003'] === OFF && off['set:75810'] === OFF && off['fig:sw585'] === OFF, JSON.stringify(off));
    await q.click('[data-act="settings"]'); await q.waitForSelector('#dlgSettings[open]'); await q.waitForTimeout(450);
    await q.check('#sTw'); await q.click('#formSettings button[type="submit"]'); await q.waitForTimeout(300); await noToast(q);
    const again = await slotOf('fig:sw585'); await shut();
    ok('J edit window: switched on again, the button promises prices again', again === ON, again);
  });

  // --- E. not in the catalogue, a figure in many sets, hostile data
  await part('absent numbers, many sets, hostile values', async () => {
    useCat();
    const y = await mkJ(); const r = await y.newPage();
    const asked = []; r.on('request', rq => asked.push(rq.url()));
    fakeItems = [dustin]; await openScan(r); await spy(r); await scanBy(r, () => pick(r));
    ok('J figure missing from its file: one plain line from the start, no button', await block(r) === ABSENT + '|0' && await seen(r) === 'msg:' + ABSENT, await block(r) + ' :: ' + await seen(r));
    fakeItems = [item('zz001', 'Unknown Prefix', 0.9)]; await r.click('[data-act="retake"]'); await scanBy(r, () => pick(r));
    ok('J file missing altogether: same line', await block(r) === ABSENT + '|0' && cat.hits.indexOf('fig/zz-0.json') >= 0, await block(r) + ' ' + cat.hits.join());
    // a figure that is in many sets, under a longer name
    fakeItems = [mike]; await r.click('[data-act="retake"]'); await scanBy(r, () => pick(r)); await details(r);
    const m1 = await r.evaluate(() => ({ h: (document.querySelector('#setsHead') || {}).textContent, n: document.querySelectorAll('.slist li').length, more: (document.querySelector('[data-act="sets-more"]') || {}).textContent }));
    ok('J a catalogue name that differs is shown in a row called Rebrickable 名稱 (not 別名), and the sets row counts every set', await kv(r) === '年份=2019|主題=Stranger Things|套組=13 個|編號=st005|Rebrickable 名稱=Mike Wheeler, Dark Blue Jacket', await kv(r));
    const first8 = await setRows(r), want8 = manySets.slice(0, 8).map(st => BL_ROW(st[0], st[1], st[2], st[3]));
    ok('J sets: the first 8 are listed, each one link with number, arrow, name, year and how many of the figure are inside; a button offers the rest', m1.h === '出現在這些套組（13）' && m1.n === 8 && m1.more === '再列出 3 個套組' && first8.join('\n') === want8.join('\n') &&
      first8[2] === '75802-1 ↗\u3000Set Number 2（2012）・內含 2 個（在新分頁開啟 BrickLink） | 75802-1 | ↗ | Set Number 2 | （2012） | ・內含 2 個 | （在新分頁開啟 BrickLink） | https://www.bricklink.com/v2/catalog/catalogitem.page?S=75802-1 | _blank | noopener noreferrer | sx | mono+sr-only', JSON.stringify(m1) + ' ' + first8.slice(0, 3).join(' ;; '));
    // 「・內含 N 個」 is kept in one piece: an element of its own that may not be broken over two lines
    const qtyBits = await r.evaluate(() => Array.from(document.querySelectorAll('#results .detail .slist li a')).filter(a => /內含/.test(a.textContent)).map(a => { const s = Array.from(a.children).filter(e => /內含/.test(e.textContent))[0];
      return s ? s.tagName + '|' + s.textContent + '|' + getComputedStyle(s).whiteSpace + '|' + s.getClientRects().length + ' line' : 'plain text in ' + a.textContent; }).join(' ; '));
    ok('J sets: 「・內含 2 個」 is a span of its own that cannot break in the middle (white-space: nowrap), and sits on one line', qtyBits === 'SPAN|・內含 2 個|nowrap|1 line', qtyBits);
    // one tap on 再列出: everything above the button stays put, the note that ends the card is carried down by as much as the list grew
    const MS = ABOVE.concat(['.dkv', '.cnt', '#setsHead'], [1, 2, 3, 4, 5, 6, 7, 8].map(n => '.slist li:nth-child(' + n + ')')); let mAbove = 'no 再列出 button', layM0 = {};
    if (await r.locator('[data-act="sets-more"]').count()) {
      await r.locator('[data-act="sets-more"]').scrollIntoViewIfNeeded(); mAbove = await tops(r, MS); layM0 = await lay(r);
      await r.click('[data-act="sets-more"]'); await r.waitForTimeout(120);
    }
    const m2 = await r.evaluate(() => { const li = document.querySelectorAll('.slist li'), d = document.querySelector('#results .detail'); return { n: li.length, more: document.querySelectorAll('[data-act="sets-more"]').length, f: !!li[8] && document.activeElement === li[8].querySelector('a'), rest: /另外還有 2 個套組沒有列出。/.test(d ? d.textContent : '') }; });
    const last3 = await setRows(r, 8);
    ok('J sets: 再列出 shows them all, focus goes to the first new one, and the ones not in the file are counted', m2.n === 11 && m2.more === 0 && m2.f && m2.rest &&
      last3.join('\n') === [BL_ROW('75808-1', 'Set Number 8', 2018, 1), BL_ROW('75809-1', '', 2019, 1), BL_ROW('758010-1', 'Set Number 10', 0, 1)].join('\n') && /^75809-1 ↗（2019）（在新分頁開啟 BrickLink） \| 75809-1 \| ↗ \|  \| （2019） \|  \| /.test(last3[1] || ''), JSON.stringify(m2) + ' ' + last3.join(' ;; '));
    const layM1 = await lay(r);
    ok('J sets: opening the rest moves nothing above the button and does not scroll the page', mAbove === await tops(r, MS) && !/missing/.test(mAbove) && layM1.y === layM0.y && layM1.y > 0, mAbove + ' -> ' + await tops(r, MS));
    ok('J sets: the note that ends the card is carried down by exactly as much as the list grew and stays right under the details', layM1.order === CARD_FIG && layM1.dH > layM0.dH + 40 && near(layM1.nT - layM0.nT, layM1.dH - layM0.dH) && near(layM1.dT, layM0.dT) && noteUnder(layM1, layM0),
      JSON.stringify({ before: [layM0.dT, layM0.dH, layM0.nT], after: [layM1.dT, layM1.dH, layM1.nT], gap: layM1.gap }));
    if (await r.locator('#results .detail .cnt').count()) { await r.locator('.cnt').first().click(); await r.waitForTimeout(100); }
    ok('J sets: the opened list stays open when a part is ticked', await r.locator('.slist li').count() === 11 && /已有 1／1/.test(await head(r)), await r.locator('.slist li').count() + ' ' + await head(r));
    // the same photo scanned again as another type gives another figure: that one's list starts closed
    cat.files['fig/st-1.json'] = { colors: {}, parts: {}, figs: { st260: { rb: 'fig-000260', name: 'Other File', year: 2020, theme: 'Stranger Things', nsets: 11, parts: [], sets: manySets } } };
    fakeItems = [item('st260', 'Other File', 0.9)];
    await scanBy(r, () => r.locator('.chip:has(input[value="fig"])').click()); await r.waitForFunction(() => (document.querySelector('#results .match h2') || {}).textContent === 'Other File', null, { timeout: 6000 }).catch(() => {}); await details(r);
    const m3 = await r.evaluate(() => ({ h2: (document.querySelector('#results .match h2') || {}).textContent, n: document.querySelectorAll('#results .slist li').length, more: (document.querySelector('[data-act="sets-more"]') || {}).textContent || 'no button', h: (document.querySelector('#setsHead') || {}).textContent }));
    ok('J sets: when the same photo is scanned again and gives another figure, that list starts with 8 rows and the 再列出 button, not opened', m3.h2 === 'Other File' && m3.h === '出現在這些套組（11）' && m3.n === 8 && m3.more === '再列出 3 個套組' && last().url.endsWith('/predict/figs/'), JSON.stringify(m3));
    // hostile values
    fakeItems = [item('st009', 'Hostile', 0.9)]; await r.click('[data-act="retake"]'); await scanBy(r, () => pick(r)); await details(r);
    ok('J hostile catalogue values are tidied in the rows: no impossible year, theme as text', await kv(r) === '主題=<b>T</b>|套組=1 個|編號=st009|Rebrickable 名稱=x', await kv(r));
    const badRows = await setRows(r);
    const bad = await r.evaluate(() => { const d = document.querySelector('#results .detail'); if (!d) return { none: true }; const sl = d.querySelector('.slist'), sa = d.querySelector('.slist a'), note = d.querySelector(':scope > p.help:last-child');
      return { x: window.__x, n: d.querySelectorAll('.plist li').length, imgs: d.querySelectorAll('img').length, names: Array.from(d.querySelectorAll('.plist .nm')).map(e => e.textContent).join(' ; '),
        sets: sl ? sl.textContent : '', nsets: d.querySelectorAll('.slist li').length, href: sa ? sa.getAttribute('href') : '', credit: note ? note.innerHTML : '', scripts: d.querySelectorAll('script, b, i, u').length, h: (d.querySelector('#partsHead') || {}).textContent }; });
    ok('J hostile catalogue values: no markup runs, bad rows and images dropped', bad.x === undefined && bad.scripts === 0 && bad.n === 3 && bad.imgs === 0 && await cnts(r) === '0／1,0／1,0／1' && bad.names === 'p"><script>window.__x=2</script> ; q ; __proto__' && bad.h === '零件清單（已有 0／3）' &&
      bad.nsets === 1 && badRows.length === 1 && badRows[0] === BL_ROW('<i>S</i>-1', '<u>N</u>', 0, 5) && bad.href === 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=%3Ci%3ES%3C%2Fi%3E-1' && /Rebrickable/.test(bad.credit) && !/<a/.test(bad.credit), JSON.stringify(bad) + ' ' + badRows.join(' ;; '));
    await r.locator('.cnt').nth(2).click(); await r.waitForTimeout(100);
    ok('J a part called __proto__ is stored like any other', await stored(r) === '{"st005":{"hair1|28":1},"st009":{"__proto__|4":1}}' && await r.evaluate(() => ({}).polluted === undefined && Object.prototype['4'] === undefined && Object.prototype['__proto__|4'] === undefined), await stored(r));
    await r.reload(); await spy(r); fakeItems = [item('st009', 'Hostile', 0.9)]; await scanBy(r, () => pick(r));
    ok('J that progress reads back after a reload', await head(r) === '零件清單（已有 1／3）' && await cnts(r) === '0／1,0／1,1／1*', await head(r) + ' ' + await cnts(r));
    // the same figure looked up by its number: the picture path in the catalogue is hostile too
    await r.evaluate(() => { location.hash = '#find=st009'; }); await r.waitForSelector('#results .match.typed'); await r.waitForTimeout(300);
    const badFind = await r.evaluate(() => ({ h2: (document.querySelector('.match h2') || {}).textContent, tags: Array.from(document.querySelectorAll('.match .meta .tag')).map(e => e.textContent).join('|'), img: Array.from(document.querySelectorAll('.match img')).map(i => i.getAttribute('src')).join(' '), ph: document.querySelectorAll('.match > .thumb.ph').length, el: document.querySelectorAll('.match b, .match script').length, x: window.__x }));
    ok('J hostile figure looked up by number: text stays text and its picture path is not used (the one picture is the recognition service\'s, by number)', badFind.h2 === 'x' && badFind.tags === 'st009|人偶|<b>T</b>' && badFind.img === 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/st009/0.webp' && badFind.ph === 0 && badFind.el === 0 && badFind.x === undefined, JSON.stringify(badFind));
    await r.goBack(); await r.waitForTimeout(500);
    ok('J hostile image paths are never requested', !asked.some(u => /evil/i.test(u)) && !reqs.some(q2 => /evil/i.test(q2.url)) && !cat.hits.some(h => /^IMG /.test(h) && /evil|\.\./i.test(h)) && stray.length === 0, asked.filter(u => /evil/i.test(u)).concat(cat.hits.filter(h => /^IMG /.test(h))).join(' '));
    // stored progress that is not what the page wrote
    await r.evaluate(() => localStorage.setItem('mfs.build', JSON.stringify({ st003: { 'hair1|28': 99, 'x': -3, 'y': 'abc' }, bad: 5, arr: [1], '': { a: 1 } })));
    await r.reload(); fakeItems = [will]; await scanBy(r, () => pick(r));
    ok('J odd stored progress is tidied, not trusted', await head(r) === '零件清單（已有 1／5）' && await cnts(r) === '1／1*,0／1,0／1,0／2', await head(r) + ' ' + await cnts(r));
    await r.locator('.cnt').nth(1).click(); await r.waitForTimeout(100);
    ok('J … and what is written back holds only real entries', /^\{"st003":\{"hair1\|28":\d+,"3626c\|73":1\}\}$/.test(await stored(r)), await stored(r));
  });

  // --- E2. 再列出 N 個套組 with a double tap: the list opens and the row that appears under the finger is not followed; nothing above the button moves
  await part('double tap on 再列出', async () => {
    const SETFILE = { sets: { '75808-1': { name: 'Set Number 8', year: 2018, theme: 'Stranger Things', np: 100, nfigs: 1, figs: [['st005', 'Mike Wheeler', 1, '']] } } };
    // the same figure for a catalogue that has set files: the last set carries the 0 flag (the set files do not have it)
    const APPSHARD = { colors: shard.colors, parts: shard.parts, figs: { st005: Object.assign({}, shard.figs.st005, { sets: manySets.map((st, i) => i === 10 ? st.concat([0]) : st) }) } };
    const UPTO = ABOVE.concat(['.dkv', '.cnt', '#setsHead'], [1, 2, 3, 4, 5, 6, 7, 8].map(n => '.slist li:nth-child(' + n + ')'));
    // kind: 'out' = catalogue without set files, the rows are links to BrickLink in a new tab; 'app' = with set files, the 9th row is a link inside the app (#find=75808-1), the last one (not in the set files) goes to Rebrickable
    // where: 'note' = the note that ends the card is in the window below the button; 'edge' = the button is at the bottom of the window, the note below it is out of sight
    // touch: the two taps are made with a finger on a touch screen instead of the mouse
    const run = async (kind, where, touch) => {
      let res = null; const gaps = [];
      for (let n = 0; n < 4 && !res; n++) {
        reset(); useCat(); fakeItems = [mike];
        if (kind === 'app') { cat.meta = { figs: 3, files: 1, sets: 11, source: 'Rebrickable', updated: '2026-12-24' }; cat.files['set/n-303.json'] = SETFILE; cat.files['fig/st-0.json'] = APPSHARD; }
        const x = await mkJ(touch ? { hasTouch: true } : undefined); const r = await x.newPage();
        const tabs = []; x.on('page', pg => tabs.push(pg.url()));
        await openScan(r); await scanBy(r, () => pick(r)); await details(r);
        if (!await r.locator('[data-act="sets-more"]').count()) { res = { err: 'no 再列出 button' }; await x.close(); break; }
        if (where === 'note') await r.locator('[data-act="sets-more"]').scrollIntoViewIfNeeded();
        else await r.evaluate(() => { const n = document.querySelector('#results .market-note'); window.scrollTo(0, scrollY + n.getBoundingClientRect().top - innerHeight - 10); });
        await r.waitForTimeout(250);
        // every click the page gets, with what it landed on and whether the page let it through
        const g = await r.evaluate(() => { window.__clk = [];
          window.addEventListener('click', e => { const a = e.target.closest ? e.target.closest('a, button') : null, rec = { t: performance.now(), on: a ? (a.dataset.act || a.getAttribute('href') || a.tagName) : e.target.tagName, let: null }; window.__clk.push(rec); setTimeout(() => { rec.let = !e.defaultPrevented; }, 0); }, true);
          const b = document.querySelector('[data-act="sets-more"]').getBoundingClientRect(), nt = document.querySelector('#results .market-note').getBoundingClientRect(), x = Math.round(b.left + b.width / 2), y = Math.round(b.top + b.height / 2), e = document.elementFromPoint(x, y);
          return { x, y, on: e && e.dataset ? e.dataset.act : '', noteTop: Math.round(nt.top), noteSeen: nt.top < innerHeight && nt.bottom > 0, vh: innerHeight }; });
        const t0 = await tops(r, UPTO), l0 = await lay(r), n0 = stray.length;
        // the second tap comes 60 ms later at the same spot (no harness delay in between)
        if (touch) { await r.touchscreen.tap(g.x, g.y); await r.waitForTimeout(60); await r.touchscreen.tap(g.x, g.y); }
        else { await r.mouse.click(g.x, g.y); await r.waitForTimeout(60); await r.mouse.click(g.x, g.y); }
        await r.waitForTimeout(450);
        const a = await r.evaluate(g => { const e = document.elementFromPoint(g.x, g.y), under = e && e.closest('a'), li = document.querySelectorAll('#results .slist li'), c = window.__clk;
          return { gap: c.length > 1 ? Math.round(c[1].t - c[0].t) : -1, clicks: c.map(k => k.on + (k.let ? '' : ' (swallowed)')).join(' ; '), rows: li.length, more: document.querySelectorAll('[data-act="sets-more"]').length, under: under ? under.getAttribute('href') : 'no link',
            ninth: li[8] && li[8].querySelector('a') ? li[8].querySelector('a').getAttribute('href') : '', focus: document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute('href') : '',
            hash: location.hash, head: (document.querySelector('#resHead') || {}).textContent, typed: !!document.querySelector('#results .match.typed'), dlg: document.querySelectorAll('dialog[open]').length }; }, g);
        gaps.push(a.gap);
        if (a.gap >= 0 && a.gap < 300) {              // both taps came inside the moment the page protects; slower ones (a busy machine) say nothing, try again
          const t1 = await tops(r, UPTO), l1 = await lay(r);
          res = Object.assign(a, { g, t0, t1, l0, l1, tabs: tabs.length, pages: x.pages().length, asked: stray.length - n0, rows9: await setRows(r, 8) });
          if (kind === 'app') {                         // the row is a working link: once the moment has passed, the same spot takes the tap
            await r.waitForTimeout(200); await r.mouse.click(g.x, g.y); await r.waitForSelector('#results .match.typed', { timeout: 6000 }).catch(() => {}); await r.waitForTimeout(300);
            res.later = (await state(r)).hash + ' ' + await r.evaluate(() => (document.querySelector('#results .match h2') || {}).textContent);
          }
        }
        await x.close();
      }
      return res ? Object.assign(res, { gaps: gaps.join() }) : { err: 'the two taps never came within 300 ms of each other', gaps: gaps.join() };
    };
    const tell = d => d.err ? d.err + ' (' + d.gaps + ' ms)' : JSON.stringify({ gap: d.gap, clicks: d.clicks, rows: d.rows, under: d.under, focus: d.focus, hash: d.hash, head: d.head, tabs: d.tabs, pages: d.pages, asked: d.asked, y: [d.l0.y, d.l1.y], note: [d.l0.nT, d.l1.nT], noteSeen: d.g.noteSeen, tap: [d.g.x, d.g.y], later: d.later });
    const opened = (d, href) => !d.err && d.g.on === 'sets-more' && d.rows === 11 && d.more === 0 && d.ninth === href && d.under === href && d.focus === href;
    const notFollowed = (d, href) => !d.err && d.clicks === 'sets-more ; ' + href + ' (swallowed)' && d.hash === '#scan' && d.head === '最可能的結果' && !d.typed && d.dlg === 0 && d.tabs === 0 && d.pages === 1 && d.asked === 0;
    const still = d => !d.err && d.t0 === d.t1 && !/missing/.test(d.t0) && d.l1.y === d.l0.y && d.l0.y > 0 && near(d.l1.dT, d.l0.dT) && d.l1.dH > d.l0.dH + 40 && near(d.l1.nT - d.l0.nT, d.l1.dH - d.l0.dH) && noteUnder(d.l1, d.l0);
    const BL8 = 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75808-1';
    const o1 = await run('out', 'note');
    ok('J double tap on 再列出 (rows that open BrickLink): the list opens, a row link is now under the finger and has focus', opened(o1, BL8) && o1.g.noteSeen, tell(o1));
    ok('J double tap on 再列出 (rows that open BrickLink): the second tap does not follow that link: no new tab, no request, same page', notFollowed(o1, BL8), tell(o1));
    ok('J double tap on 再列出 with the note below in the window: the page does not scroll and every row above the button stays where it was; the note moves down by what the list grew', still(o1) && o1.g.noteSeen, o1.err ? tell(o1) : o1.t0 + ' -> ' + o1.t1 + ' note ' + o1.l0.nT + ' -> ' + o1.l1.nT);
    const o2 = await run('out', 'edge');
    ok('J double tap on 再列出 at the bottom of the window (note out of sight): same, the list opens, the link is not followed, nothing above moves, no scroll', opened(o2, BL8) && notFollowed(o2, BL8) && still(o2) && !o2.g.noteSeen, tell(o2));
    const a1 = await run('app', 'note');
    ok('J double tap on 再列出 (rows that open inside the app): the list opens and the second tap does not open the set under the finger: address, result and scroll position stay', opened(a1, '#find=75808-1') && notFollowed(a1, '#find=75808-1') && still(a1) && a1.g.noteSeen, tell(a1));
    ok('J … the opened rows are what the catalogue says: in-app links for sets the set files have, a Rebrickable link in a new tab for one they do not', !a1.err && (a1.rows9 || []).join('\n') === [APP_ROW('75808-1', 'Set Number 8', 2018, 1), APP_ROW('75809-1', '', 2019, 1), RB_ROW('758010-1', 'Set Number 10', 0, 1)].join('\n'), (a1.rows9 || []).join(' ;; '));
    ok('J … and a tap on that row a moment later does open the set', !a1.err && a1.later === '#find=75808-1 Set Number 8', String(a1.later));
    const a2 = await run('app', 'edge');
    ok('J double tap on 再列出 inside the app at the bottom of the window: same', opened(a2, '#find=75808-1') && notFollowed(a2, '#find=75808-1') && still(a2) && !a2.g.noteSeen, tell(a2));
    const f1 = await run('app', 'note', true);
    ok('J double tap on 再列出 with a finger on a touch screen: same, the set under the finger is not opened and nothing above moves', opened(f1, '#find=75808-1') && notFollowed(f1, '#find=75808-1') && still(f1) && f1.g.noteSeen, tell(f1));
  });

  // --- F. the catalogue file cannot be read; retry; history entries
  await part('network trouble, retry, history', async () => {
    useCat(); cat.mode = 'fail';
    const y = await mkJ(); const r = await y.newPage();
    fakeItems = [item('st260', 'Other File', 0.9)]; await openScan(r); await spy(r); await scanBy(r, () => pick(r));
    ok('J network trouble: the card says so from the start and offers a retry', await block(r) === TROUBLE + '|1' && await r.locator('#results .detail [data-act="info-retry"]').count() === 1 && await seen(r) === 'msg:' + TROUBLE, await block(r) + ' :: ' + await seen(r));
    cat.delay = 400; await spy(r); await r.waitForTimeout(250); await hear(r);       // the scan's own announcement is out by now
    await r.click('#results .detail [data-act="info-retry"]'); await r.waitForTimeout(1300);
    const saidFail = await said(r);
    ok('J a retry that fails again shows 查詢… while it asks, then the retry button again with focus on it, and tells a screen reader 還是讀不到，可能是網路不穩 (nothing about anything having arrived)', await seen(r) === 'msg:' + LOADING + ' > msg:' + TROUBLE && await focusOf(r) === 'BUTTON[info-retry]' && saidFail === '還是讀不到，可能是網路不穩' && await srOk(r), await seen(r) + ' focus ' + await focusOf(r) + ' announced: "' + saidFail + '"');
    useCat(); cat.delay = 400; cat.files['fig/st-1.json'] = { colors: {}, parts: {}, figs: { st260: { rb: 'fig-000260', name: 'n', year: 2021, theme: 'Stranger Things', nsets: 0, parts: [], sets: [] } } };
    await spy(r); await hear(r); await r.click('#results .detail [data-act="info-retry"]'); await details(r); await r.waitForTimeout(250);
    // these details have no heading to go to (no parts, no sets): focus stays on the result's heading, where it was put while the page was asking
    ok('J retry works: the details replace the line, the row is called Rebrickable 名稱, focus stays on the result heading when the details have no heading of their own, and the outcome is announced',
      await seen(r) === 'msg:' + LOADING + ' > full' && await kv(r) === '年份=2021|主題=Stranger Things|編號=st260|Rebrickable 名稱=n' && await focusOf(r) === 'H2#resHead' && await r.locator('#results .detail h3').count() === 0 && await said(r) === '年份和清單已經補上' && await srOk(r),
      await seen(r) + ' ' + await kv(r) + ' focus ' + await focusOf(r) + ' announced: "' + await said(r) + '"');
    ok('J details without parts or sets say so', /目錄裡沒有這一款的零件和套組資料。/.test(await block(r)) && await r.locator('#results .detail .plist, #results .detail .slist, #results .detail h3, #results .detail .cnt').count() === 0 && /Rebrickable/.test(await block(r)), await block(r));
    // broken file
    cat.delay = 0; cat.files['fig/st-2.json'] = '{not json'; fakeItems = [item('st500', 'Broken File', 0.9)]; await r.click('[data-act="retake"]'); await scanBy(r, () => pick(r));
    ok('J unreadable file is treated like network trouble', await block(r) === TROUBLE + '|1', await block(r));
    // history entries
    fakeItems = [will]; await r.click('[data-act="retake"]'); await scanBy(r, () => pick(r)); await details(r);
    await r.locator('.cnt').nth(0).click(); await r.waitForTimeout(100);
    await r.click('a[data-tab="history"]'); await spy(r); await r.locator('.hist button').first().click(); await r.waitForSelector('#resHead'); await r.waitForTimeout(600);
    ok('J a reopened history entry has the details at once', await seen(r) === 'full' && (await state(r)).head === '當時的結果' && await kv(r) === WILL_KV && await head(r) === '零件清單（已有 1／5）', await seen(r) + ' ' + await kv(r) + ' ' + await head(r));
    await r.reload(); await r.waitForTimeout(400);
    await r.click('a[data-tab="history"]'); await r.locator('.hist button').first().click(); await details(r); await r.waitForTimeout(600);
    if (await r.locator('#results .detail .cnt').count() > 1) { await r.locator('.cnt').nth(1).click(); await r.waitForTimeout(100); }
    ok('J a history entry opened after a reload gets the details too, and its checklist works', (await state(r)).head === '當時的結果' && await r.locator('#results .detail .plist li').count() === 4 && await head(r) === '零件清單（已有 2／5）' && await stored(r) === '{"st003":{"hair1|28":1,"3626c|73":1}}' && await focusOf(r) === 'BUTTON[part-have:1]', await head(r) + ' ' + await stored(r) + ' ' + await focusOf(r));
  });

  // --- F2. 再試一次 on the details: where focus goes and what a screen reader is told. Every case starts on a fresh page, a file that was read once is not asked for again
  await part('retry: focus and announcements', async () => {
    const y = await mkJ(); const r = await y.newPage();
    const setsOnly = { colors: {}, parts: {}, figs: { st003: { rb: 'fig-003509', name: 'Will Byers', year: 2019, theme: 'Stranger Things', nsets: 1, parts: [], sets: [['75810-1', 'The Upside Down', 2019, 1]] } } };
    // scan while the file cannot be read, then let the retry find `files`; `during` runs while the page is still asking
    const retry = async (it, files, during) => {
      await r.goto('about:blank'); useCat(); cat.mode = 'fail'; cat.delay = 0; fakeItems = [it];
      await openScan(r); await scanBy(r, () => pick(r)); await r.waitForSelector('#results .detail [data-act="info-retry"]'); await r.waitForTimeout(250);
      cat.mode = 'on'; cat.files = files; cat.delay = 1200; await spy(r); await hear(r);
      await r.click('#results .detail [data-act="info-retry"]'); await r.waitForTimeout(150);
      const asking = await block(r) + ' focus ' + await focusOf(r), y0 = await r.evaluate(() => Math.round(scrollY));
      if (during) await during();
      await r.waitForFunction(() => { const d = document.querySelector('#results .detail'); return d && !/查詢/.test(d.textContent); }, null, { timeout: 6000 }).catch(() => {});
      await r.waitForTimeout(250);
      return { asking, focus: await focusOf(r), said: await said(r), seen: await seen(r), moved: await r.evaluate(() => Math.round(scrollY)) - y0,
        first: await r.evaluate(() => { const h = document.querySelector('#results .detail h3'), a = document.activeElement; return !!h && h === a && h.getClientRects().length > 0 && h.getBoundingClientRect().top >= 0 && h.getBoundingClientRect().bottom <= innerHeight; }) };
    };
    const ASKING = LOADING + '|0 focus H2#resHead';
    const a = await retry(will, { 'fig/st-0.json': shard });
    ok('J retry that brings the details: focus goes to the first heading inside them (零件清單), which is on screen, and the page does not scroll', a.asking === ASKING && a.seen === 'msg:' + LOADING + ' > full' && a.focus === 'H3#partsHead' && a.first && a.moved === 0 && await kv(r) === WILL_KV, JSON.stringify(a));
    ok('J retry that brings the details: a screen reader is told 年份和清單已經補上 (once, in the polite status region)', a.said === '年份和清單已經補上' && await srOk(r), 'announced: "' + a.said + '"');
    const b = await retry(will, { 'fig/st-0.json': setsOnly });
    ok('J retry that brings details without a parts list: focus goes to the first heading there is (出現在這些套組)', b.seen === 'msg:' + LOADING + ' > full' && b.focus === 'H3#setsHead' && b.first && b.said === '年份和清單已經補上', JSON.stringify(b));
    const c = await retry(dustin, { 'fig/st-0.json': shard });
    ok('J retry that finds the number is not in the catalogue: the line says so, focus stays on the result heading, and a screen reader is told 目錄裡還沒有這一款的資料', c.asking === ASKING && c.seen === 'msg:' + LOADING + ' > msg:' + ABSENT && await block(r) === ABSENT + '|0' && c.focus === 'H2#resHead' && c.said === '目錄裡還沒有這一款的資料', JSON.stringify(c));
    const d = await retry(will, { 'fig/st-0.json': shard }, async () => { await r.locator('.match [data-act="add"]').focus(); });
    ok('J retry: focus the user has moved elsewhere meanwhile is left alone, the outcome is still announced', d.seen === 'msg:' + LOADING + ' > full' && d.focus === 'BUTTON[add:0]' && d.said === '年份和清單已經補上', JSON.stringify(d));
  });

  // --- G. parts: colours, and no details block
  await part('parts and colours', async () => {
    useCat();
    const z = await mkJ(); const pg = await z.newPage();
    fakeItems = [item('3001', 'Brick 2 x 4', 0.87, { type: 'part', category: 'Brick', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001' }] })];
    fakeColors = [{ id: '85', name: 'Dark Bluish Gray', score: 0.534 }, { id: 55, name: 'Sand <b>Blue</b>', score: 0.28 }, { id: 'x"><i>', name: 'Bad Id', score: 0.3 }, { id: '11', name: '', score: 0.2 }, null, { id: '11', name: 'Black', score: 'high' }, { id: '1', name: 'White', score: 0.1 }];
    await openScan(pg); await scanBy(pg, () => pick(pg));
    const col = await pg.evaluate(() => ({ txt: Array.from(document.querySelectorAll('.colors a')).map(a => a.textContent).join(' | '), hrefs: Array.from(document.querySelectorAll('.colors a')).map(a => a.getAttribute('href')).join(' '), detail: document.querySelectorAll('#results .detail').length, b: document.querySelectorAll('.colors b, .colors i').length, note: (document.querySelector('.colors-note') || {}).textContent, small: Array.from(document.querySelectorAll('.colors a')).filter(a => a.getBoundingClientRect().height < 43.5).length, rel: Array.from(document.querySelectorAll('.colors a')).every(a => a.rel === 'noopener noreferrer' && a.target === '_blank') }));
    ok('J part colours: listed with percentages, bad entries dropped', col.txt === 'Dark Bluish Gray 53% ↗：查這個顏色的行情 | Sand <b>Blue</b> 28% ↗：查這個顏色的行情 | Black ↗：查這個顏色的行情' && col.b === 0, col.txt);
    ok('J part colours: each opens the price guide for that colour', col.hrefs === 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001&idColor=85#T=P&C=85 https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001&idColor=55#T=P&C=55 https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001&idColor=11#T=P&C=11' && col.rel && col.small === 0, col.hrefs);
    ok('J part colours: caveat shown, no details block for parts', /顏色是從照片估的/.test(col.note) && col.detail === 0, col.note + ' ' + col.detail);
    const layG = await lay(pg);
    ok('J part colours come after the 查行情 links and before the long note, which ends the card here too', layG.order === 'thumb > div > row > market > colors > note.colors-note > note.market-note', layG.order);
    ok('J colour request: asked for in automatic mode', /predict_color=true/.test(last().query) && /top_k_colors=3/.test(last().query) && last().url.endsWith('/predict/'), last().query);
    ok('J no catalogue file fetched for a part', cat.hits.filter(h => /^(fig|set)\//.test(h)).length === 0, cat.hits.join());
    await pg.screenshot({ path: path.join(OUT, 'j3-colors-390.png'), fullPage: true });
    await pg.locator('.chip:has(input[value="fig"])').click(); await pg.waitForTimeout(900); await idle(pg);
    ok('J colour request: not sent for figure-only recognition', last().url.endsWith('/predict/figs/') && !/predict_color/.test(last().query) && /top_k_items=30/.test(last().query), last().url + '?' + last().query);
    await pg.locator('.chip:has(input[value="part"])').click(); await pg.waitForTimeout(900); await idle(pg);
    ok('J colour request: sent for part recognition', last().url.endsWith('/predict/parts/') && /predict_color=true/.test(last().query), last().url + '?' + last().query);
    fakeItems = [will]; fakeColors = [{ id: '85', name: 'Dark Bluish Gray', score: 0.5 }];
    await pg.locator('.chip:has(input[value="auto"])').click(); await pg.waitForTimeout(900); await idle(pg); await pg.waitForSelector('#results .match');
    ok('J colours are not shown for a figure, the details are', await pg.locator('.colors').count() === 0 && await pg.locator('.match').count() === 1 && await pg.locator('#results .match .detail .plist li').count() === 4);
    // a set, with a catalogue that has figure files only
    fakeItems = [item('75810-1', 'The Upside Down', 0.9, { type: 'set', category: 'Stranger Things', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1' }] })]; fakeColors = null; cat.hits = [];
    await pg.click('[data-act="retake"]'); await scanBy(pg, () => pick(pg)); await pg.waitForTimeout(300);
    ok('J a set gets no details block and no file request while the catalogue has no set files', await pg.locator('#results .detail').count() === 0 && cat.hits.filter(h => /^(fig|set)\//.test(h)).length === 0 && /看詳細資料/.test(await pg.locator('.match .row').first().textContent()), cat.hits.join());
  });

  // --- H. no catalogue published: nothing extra appears
  await part('no catalogue', async () => {
    const o = await mkJ(); const op = await o.newPage();
    fakeItems = [will, dustin]; await openScan(op); await spy(op); await scanBy(op, () => pick(op)); await op.waitForTimeout(500);
    ok('J without a catalogue: no details block, original link label, no file requests', await op.locator('#results .detail').count() === 0 && await seen(op) === 'card' && /看詳細資料/.test(await op.locator('.match .row').first().textContent()) && cat.hits.join() === 'meta.json', await seen(op) + ' ' + cat.hits.join());
    await op.click('.match [data-act="add"]'); await op.waitForTimeout(200); await noToast(op);
    await op.click('.match [data-act="edit"]'); await op.waitForSelector('#dlgItem[open]'); await op.waitForTimeout(450);
    ok('J without a catalogue: edit window has no details slot', await op.evaluate(() => document.querySelector('#iInfo').hidden));
  });

  // --- I. the catalogue file answers after the card is already on screen (slower than the 1.5 s the card waits for it)
  await part('details that arrive late', async () => {
    useCat(); cat.delay = 3200; apiDelay = 50;
    const l = await mkJ({ hasTouch: true }); const lp = await l.newPage();
    fakeItems = [will, dustin]; await openScan(lp); await spy(lp); await scanBy(lp, () => pick(lp));
    const lateMsg = await block(lp);
    ok('J a slow catalogue does not hold the card back: it shows with one line 查詢… where the details will be', lateMsg === LOADING + '|0' && cat.hits.indexOf('fig/st-0.json') >= 0, lateMsg);
    await lp.locator('.match [data-act="add"]').focus();
    const up0 = await tops(lp, ABOVE), dn0 = await tops(lp, BELOW), lay0 = await lay(lp);
    await details(lp, 9000);
    const up1 = await tops(lp, ABOVE), dn1 = await tops(lp, BELOW), lay1 = await lay(lp);
    ok('J when the details arrive late, nothing above them moves (加入收藏, price row, 查行情 links) and the page does not scroll', up0 === up1 && !/missing/.test(up0), up0 + ' -> ' + up1);
    ok('J the long note under the 查詢… line is carried down by exactly as much as the details grew, and stays right under them as the last thing on the card', lay0.order === CARD_FIG && lay1.order === CARD_FIG && noteUnder(lay0) && noteUnder(lay1, lay0) && near(lay1.dT, lay0.dT) && lay1.dH > lay0.dH + 100 && near(lay1.nT - lay0.nT, lay1.dH - lay0.dH),
      JSON.stringify({ before: [lay0.dT, lay0.dH, lay0.nT], after: [lay1.dT, lay1.dH, lay1.nT], gap: lay1.gap }));
    ok('J the late details are complete, replace the line, and leave focus on 加入收藏', await seen(lp) === 'msg:' + LOADING + ' > full' && await focusOf(lp) === 'BUTTON[add:0]' && await kv(lp) === WILL_KV && await lp.locator('#results .detail .plist li').count() === 4 && dn0 !== dn1, await seen(lp) + ' focus ' + await focusOf(lp) + ' below ' + dn0 + ' -> ' + dn1);
    await lp.close();
    // the instant they arrive, what was below has moved down: a tap in that instant must not count
    const lp2 = await l.newPage(); await openScan(lp2); await scanBy(lp2, () => pick(lp2));
    // only what is inside the details or comes after them is protected: a tap there is swallowed (for a link that means it is not followed either)
    await lp2.evaluate(() => { window.__late = null; const box = document.querySelector('#results'), top = s => { const e = box.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top) : -1; }, was = top('.alt [data-act="add"]');
      const hit = s => { const e = box.querySelector(s); return !e ? 'missing' : e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })) ? 'taken' : 'swallowed'; };
      new MutationObserver((m, ob) => { if (!box.querySelector('.detail .dkv')) return; ob.disconnect();
        const now = top('.alt [data-act="add"]');
        const inside = ['.detail .cnt', '.detail [data-act="part-all"]', '.detail [data-act="copy"]', '.detail .slist a'].map(hit).join(), after = ['.alt [data-act="add"]', '[data-act="retake"]'].map(hit).join();
        window.__late = { was, now, inside, after, col: localStorage.getItem('mfs.collection'), build: localStorage.getItem('mfs.build'), cnt: (box.querySelector('.detail .cnt') || {}).textContent, head: (box.querySelector('#partsHead') || {}).textContent,
          card: !!box.querySelector('.match'), toast: document.querySelector('#toast').classList.contains('on') };
      }).observe(box, { childList: true, subtree: true }); });
    await lp2.waitForFunction(() => window.__late, null, { timeout: 9000 }).catch(() => {});
    const late = await lp2.evaluate(() => window.__late) || {};
    ok('J the late details push what is below them down, and a tap in that instant inside them (a counter, 全部都有, 複製, a set link) or after them (a candidate\'s 加入收藏, 換一張照片) is ignored',
      late.was > 0 && late.now > late.was + 100 && late.inside === 'swallowed,swallowed,swallowed,swallowed' && late.after === 'swallowed,swallowed' && late.col === null && late.build === null && late.cnt === '0／1' && late.head === '零件清單（已有 0／5）' && late.card === true && late.toast === false && l.pages().length === 1, JSON.stringify(late) + ' tabs ' + l.pages().length);
    await lp2.waitForTimeout(450); await lp2.locator('.cnt').first().fastClick(); await lp2.waitForTimeout(100);
    ok('J a moment later the same counter takes the tap', await stored(lp2) === '{"st003":{"hair1|28":1}}', await stored(lp2));
    await lp2.close();
    // a window is open on top when they arrive: nothing in it moves, so a tap in it must count
    const lp3 = await l.newPage(); await openScan(lp3); await scanBy(lp3, () => pick(lp3));
    await lp3.fastClick('[data-act="settings"]'); await lp3.waitForSelector('#dlgSettings[open]');
    await lp3.evaluate(() => { window.__dlg = null; const box = document.querySelector('#results');
      new MutationObserver((m, ob) => { if (!box.querySelector('.detail .dkv')) return; ob.disconnect(); const d = document.querySelector('#dlgSettings'), b = d.querySelector('[data-act="close-dlg"]'); if (b) b.click(); window.__dlg = { wasOpen: !!b, stillOpen: d.open }; }).observe(box, { childList: true, subtree: true }); });
    await lp3.waitForFunction(() => window.__dlg, null, { timeout: 9000 }).catch(() => {});
    const dl = await lp3.evaluate(() => window.__dlg) || {};
    await lp3.close();
    // … and so must a tap on the card's own 加入收藏, which is above the block and stays where it was
    const lp4 = await l.newPage(); await openScan(lp4); await scanBy(lp4, () => pick(lp4));
    await lp4.evaluate(() => { window.__own = null; const box = document.querySelector('#results'), top = () => { const e = box.querySelector('.match [data-act="add"]'); return e ? Math.round(e.getBoundingClientRect().top) : -1; }, was = top();
      new MutationObserver((m, ob) => { if (!box.querySelector('.detail .dkv')) return; ob.disconnect(); const now = top(), e = box.querySelector('.match [data-act="add"]');
        const went = !e ? 'missing' : e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })) ? 'taken' : 'swallowed';
        window.__own = { was, now, went, added: /"id":"st003"/.test(localStorage.getItem('mfs.collection') || ''), label: (box.querySelector('.match [data-act="add"]') || {}).textContent }; }).observe(box, { childList: true, subtree: true }); });
    await lp4.waitForFunction(() => window.__own, null, { timeout: 9000 }).catch(() => {});
    const own = await lp4.evaluate(() => window.__own) || {};
    ok('J a tap in that instant above the details works at once: 加入收藏 on the card itself, which did not move', own.was > 0 && own.was === own.now && own.went === 'taken' && own.added === true && own.label === '再加 1 個（已有 1）', JSON.stringify(own));
    ok('J a window that is open on top is never blocked: its 關閉 button works in that instant', dl.wasOpen === true && dl.stillOpen === false, JSON.stringify(dl));
    await lp4.close();
    // the tab bar is fixed to the bottom of the window: it does not move either when the details arrive
    const lp5 = await l.newPage(); await openScan(lp5); await scanBy(lp5, () => pick(lp5));
    await lp5.evaluate(() => { window.__tab = null; const box = document.querySelector('#results'), a = document.querySelector('.tabbar a[data-tab="collection"]'), top = () => Math.round(a.getBoundingClientRect().top), was = top();
      new MutationObserver((m, ob) => { if (!box.querySelector('.detail .dkv')) return; ob.disconnect(); const now = top();
        const hit = e => !e ? 'missing' : e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })) ? 'taken' : 'swallowed';
        // first what must be refused (inside the block, and after it), then the tab bar: all in the same instant
        const stored = () => localStorage.getItem('mfs.build') + ' ' + localStorage.getItem('mfs.collection'), s0 = stored();      // earlier pages of this part have ticked a part and added an item
        const inside = hit(box.querySelector('.detail .cnt')), after = hit(box.querySelector('.alt [data-act="add"]'));
        window.__tab = { was, now, inside, after, kept: stored() === s0, fixed: getComputedStyle(a.closest('.tabbar')).position, went: hit(a) }; }).observe(box, { childList: true, subtree: true }); });
    await lp5.waitForFunction(() => window.__tab, null, { timeout: 9000 }).catch(() => {});
    await lp5.waitForTimeout(300);
    const tb = Object.assign(await lp5.evaluate(() => window.__tab) || {}, await lp5.evaluate(() => ({ hash: location.hash, view: Array.from(document.querySelectorAll('main > section')).filter(s => !s.hidden).map(s => s.id).join() })));
    ok('J a tap in that instant on the tab bar, which is fixed and did not move, works at once too (收藏 opens), while in the very same instant a counter inside the block and a candidate\'s 加入收藏 after it are refused',
      tb.was > 0 && tb.was === tb.now && tb.fixed === 'fixed' && tb.went === 'taken' && tb.hash === '#collection' && tb.view === 'view-collection' && tb.inside === 'swallowed' && tb.after === 'swallowed' && tb.kept === true, JSON.stringify(tb));
    await lp5.close();
  });

  // --- the same with a real pointer: the finger is on its way to a candidate's 加入收藏 when the block arrives and a parts counter slides under it
  await part('a real tap as the details arrive', async () => {
    useCat(); apiDelay = 50;
    const lt = await mkJ({ hasTouch: true, viewport: { width: 390, height: 1500 } });
    fakeItems = [will, dustin, item('st006', 'Lucas Sinclair', 0.6), item('st007', 'Eleven', 0.58), item('st008', 'Jim Hopper', 0.56)];
    const g0 = await lt.newPage(); await openScan(g0); await scanBy(g0, () => pick(g0)); await details(g0);
    const fin = await g0.evaluate(() => Array.from(document.querySelectorAll('#results .detail .cnt')).map(e => { const c = e.getBoundingClientRect(); return [c.left, c.top, c.right, c.bottom]; }));     // where the counters end up
    await g0.close(); cat.delay = 3200;
    let tap = null; const tries = [];
    for (let n = 0; n < 4 && !tap; n++) {
      const p = await lt.newPage();
      let arrived; const gate = new Promise(res => { arrived = res; });
      await p.exposeFunction('__arrived', () => arrived());
      await openScan(p); await scanBy(p, () => pick(p));
      const pt = await p.evaluate(fin => {
        let best = null;
        Array.from(document.querySelectorAll('#results .alt [data-act="add"]')).forEach(e => { const a = e.getBoundingClientRect(); fin.forEach(c => {
          const w = Math.min(a.right, c[2]) - Math.max(a.left, c[0]), h = Math.min(a.bottom, c[3]) - Math.max(a.top, c[1]);
          if (w >= 8 && h >= 8 && (!best || h > best.h)) best = { x: Math.round(Math.max(a.left, c[0]) + w / 2), y: Math.round(Math.max(a.top, c[1]) + h / 2), h: Math.round(h) }; }); });
        window.__clk = []; window.__t0 = 0;
        window.addEventListener('click', e => { const el = e.target.closest ? e.target.closest('[data-act]') : null; window.__clk.push({ t: performance.now(), act: el ? el.dataset.act : e.target.tagName }); }, true);
        const box = document.querySelector('#results');
        new MutationObserver((m, ob) => { if (!box.querySelector('.detail .dkv')) return; ob.disconnect(); window.__t0 = performance.now(); window.__arrived(); }).observe(box, { childList: true, subtree: true });
        if (best) { const e = document.elementFromPoint(best.x, best.y), el = e && e.closest('[data-act]'); best.before = el ? el.dataset.act : (e ? e.tagName : 'nothing'); best.early = !!box.querySelector('.detail .dkv'); }
        return best;
      }, fin);
      if (!pt || pt.early) { tap = { err: pt ? 'the details were on the card before the tap could be set up' : 'no spot where a candidate\'s button and a counter overlap' }; await p.close(); break; }
      await p.mouse.move(pt.x, pt.y);
      await Promise.race([gate, new Promise(res => setTimeout(res, 9000))]);
      await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(200);
      const res = await p.evaluate(() => ({ dt: window.__clk.length && window.__t0 ? Math.round(window.__clk[0].t - window.__t0) : -1, hit: window.__clk.map(c => c.act).join(), col: localStorage.getItem('mfs.collection'), build: localStorage.getItem('mfs.build'), head: (document.querySelector('#partsHead') || {}).textContent }));
      res.before = pt.before; tries.push(res.dt);
      if (res.dt >= 0 && res.dt < 300) {               // the tap came inside the moment the page protects; a slower one says nothing, try again
        await p.waitForTimeout(450); await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(150);
        res.build2 = await stored(p); tap = res;
      }
      await p.close();
    }
    ok('J a real tap aimed at a candidate\'s 加入收藏 that lands on a parts counter because the details just arrived does nothing', !!tap && !tap.err && tap.before === 'add' && tap.hit === 'part-have' && tap.col === null && tap.build === null && tap.head === '零件清單（已有 0／5）', JSON.stringify(tap) + ' ms after arrival: ' + tries.join());
    ok('J the same spot takes the tap once that moment has passed', !!tap && /^\{"st003":\{"[^"]+":1\}\}$/.test(tap.build2 || ''), tap ? String(tap.build2) : '');
  });

  // --- the details arrive late on a page that has been scrolled
  await part('late details and the scroll position', async () => {
    useCat(); apiDelay = 50;
    const l = await mkJ({ hasTouch: true, viewport: { width: 390, height: 600 } });
    const many = [will, dustin].concat(['st006', 'st007', 'st008', 'st011', 'st012', 'st013'].map((id, i) => item(id, 'Candidate ' + i, 0.6 - i / 100)));
    // the card is on screen with 查詢…; the page is scrolled until the top of that line is `at` px from the top of the window (below 0: scrolled past it), then the details arrive
    // noAnchor: the browser's own scroll anchoring is switched off for the whole page, which is how Safari behaves (it has none)
    const arrive = async (at, noAnchor) => {
      cat.delay = 4000; fakeItems = many;                 // long enough to scroll and measure before they arrive, also on a busy machine
      const p = await l.newPage(); await openScan(p);
      if (noAnchor) await p.addStyleTag({ content: 'html, body, * { overflow-anchor: none !important }' });
      await scanBy(p, () => pick(p));
      const early = await block(p);
      const got = await p.evaluate(at => { const d = document.querySelector('#results .detail'); if (!d) return null; window.scrollTo(0, scrollY + d.getBoundingClientRect().top - at); return Math.round(d.getBoundingClientRect().top); }, at);
      await p.waitForTimeout(150);
      const anchor = await p.evaluate(() => [document.documentElement, document.body, document.querySelector('#results'), document.querySelector('#results .detail')].map(e => e ? getComputedStyle(e).overflowAnchor : 'missing').join());
      const bottom = await p.evaluate(() => { const d = document.querySelector('#results .detail'); return d ? Math.round(d.getBoundingClientRect().bottom) : null; });      // where the 查詢… block ends: 0 or less = wholly above the window
      const below = () => p.evaluate(() => ['.alt [data-act="add"]', '[data-act="retake"]'].map(s => { const e = document.querySelector('#results ' + s); return e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null; }));
      const a0 = await tops(p, ABOVE), l0 = await lay(p), b0 = await below();
      await details(p, 9000); await p.waitForTimeout(200);
      const a1 = await tops(p, ABOVE), l1 = await lay(p), b1 = await below(), full = await p.locator('#results .detail .plist li').count();
      await p.close();
      const grew = Math.round((l1.dH - l0.dH) * 10) / 10;
      return { at, got, bottom, anchor, early, full, a0, a1, l0, l1, grew, dy: l1.y - l0.y, blockMoved: Math.round((l1.dT - l0.dT) * 10) / 10, noteMoved: Math.round((l1.nT - l0.nT) * 10) / 10, belowMoved: b0.map((v, i) => Math.round((b1[i] - v) * 10) / 10) };
    };
    const tell = d => JSON.stringify({ lineTopAt: d.got, lineBottomAt: d.bottom, anchoring: d.anchor, scrollY: [d.l0.y, d.l1.y], grew: d.grew, blockMoved: d.blockMoved, noteMoved: d.noteMoved, belowMoved: d.belowMoved });
    const allBy = (d, v) => d.belowMoved.length === 2 && d.belowMoved.concat([d.noteMoved]).every(m => Math.abs(m - v) <= 1);      // the note and what follows the card all moved by v
    // in view: the page must not scroll, what is above stays, the block opens downwards and pushes the rest down by what it grew
    const inView = d => d.early === LOADING + '|0' && d.full === 4 && d.got === d.at && d.l0.y > 0 && d.dy === 0 && d.a0 === d.a1 && !/missing/.test(d.a0) && d.blockMoved === 0 && d.grew > 100 && allBy(d, d.grew) && noteUnder(d.l1, d.l0);
    const top = await arrive(4);
    ok('J late details with the 查詢… line at the very top of the window (everything above it scrolled out): window.scrollY does not change, the block opens downwards', inView(top), tell(top));
    const mid = await arrive(300);
    ok('J late details with the 查詢… line in the middle of the window on a scrolled page: window.scrollY does not change, nothing above moves', inView(mid), tell(mid));
    // scrolled past the block: the page may compensate (scroll by what the block grew, so that what is on screen stays), or leave the scroll position alone; nothing in between
    const how = d => d.dy === 0 ? (d.blockMoved === 0 && allBy(d, d.grew) ? 'did not scroll: what was on screen moved down by ' + d.grew + ' px' : 'INCONSISTENT')
      : Math.abs(d.dy - d.grew) <= 1 && allBy(d, 0) ? 'compensated: scrolled by ' + d.dy + ' px, what was on screen stayed where it was and the details opened above the window' : 'INCONSISTENT';
    // wholly past the block: what the reader is looking at must stay where it is, so the page moves by exactly what the block grew above the window. Chromium does that by itself (scroll anchoring);
    // where the browser does not (Safari; here: anchoring switched off) the page has to do it
    const kept = d => d.early === LOADING + '|0' && d.full === 4 && d.grew > 100 && d.l0.y > 0 && Math.abs(d.dy - d.grew) <= 1 && allBy(d, 0) && /^compensated/.test(how(d));
    const past = await arrive(-120);
    ok('J late details when the reader has scrolled wholly past the block (its top 120 px above the window, its bottom above it too): what is on screen stays where it was, the page has moved by exactly what the block grew', past.got === -120 && past.bottom <= 0 && past.anchor === 'auto,auto,auto,auto' && kept(past), how(past) + ' ' + tell(past));
    const pastOff = await arrive(-120, true);
    ok('J … the same with the browser\'s scroll anchoring switched off (overflow-anchor: none on html, body and everything else, as in Safari): the page itself scrolls by what the block grew and what is on screen stays where it was', pastOff.got === -120 && pastOff.bottom <= 0 && pastOff.anchor === 'none,none,none,none' && kept(pastOff), how(pastOff) + ' ' + tell(pastOff));
    // partly visible (the top of the line is above the window, its bottom inside): it counts as in view, the page does not scroll and the block opens downwards from where it is
    const part2 = await arrive(-20);
    ok('J late details when the 查詢… line is half scrolled out (its top 20 px above the window, its bottom inside): window.scrollY does not change, the block opens downwards and nothing above it moves', part2.bottom > 0 && part2.anchor === 'auto,auto,auto,auto' && inView(part2), how(part2) + ' ' + tell(part2));
    const part2Off = await arrive(-20, true);
    ok('J … the same with scroll anchoring switched off: window.scrollY does not change', part2Off.bottom > 0 && part2Off.anchor === 'none,none,none,none' && inView(part2Off), how(part2Off) + ' ' + tell(part2Off));
  });

  // --- a late answer that the number is not in the catalogue; a late index
  await part('late answers that change little', async () => {
    useCat(); cat.delay = 2600; apiDelay = 50;
    const la = await mkJ({ hasTouch: true }); const ap = await la.newPage();
    fakeItems = [dustin, will]; await openScan(ap); await spy(ap); await scanBy(ap, () => pick(ap));
    const AS = ABOVE.concat(['.detail'], NOTE, BELOW), a0 = await tops(ap, AS);
    await ap.waitForFunction(() => /目錄裡還沒有/.test((document.querySelector('#results .detail') || {}).textContent || ''), null, { timeout: 9000 }).catch(() => {});
    ok('J a late "not in the catalogue" replaces 查詢… in place: nothing above or below moves', await seen(ap) === 'msg:' + LOADING + ' > msg:' + ABSENT && a0 === await tops(ap, AS) && !/missing/.test(a0), await seen(ap) + ' :: ' + a0 + ' -> ' + await tops(ap, AS));
    await ap.close();
    // the catalogue's index (meta.json) arrives after the first result
    cat.delay = 0; cat.metaDelay = 2500;
    const mp = await la.newPage();
    fakeItems = [will, dustin]; await openScan(mp); await spy(mp); await scanBy(mp, () => pick(mp));
    const ES = ['.match h2', '.match [data-act="add"]', '.twrow', '.market a', '.market a:last-child'], early = await mp.locator('#results .detail').count(), e0 = await tops(mp, ES), le0 = await lay(mp);
    await details(mp, 8000);
    const le1 = await lay(mp);
    ok('J a late catalogue index still brings the details onto the card', early === 0 && /^card > (msg:查詢年份、套組和零件清單… > )?full$/.test(await seen(mp)) && await head(mp) === '零件清單（已有 0／5）' && /到 BrickLink 看/.test(await mp.locator('.match .row').first().textContent()), early + ' ' + await seen(mp) + ' ' + await head(mp));
    ok('J … and nothing above them moves then either', e0 === await tops(mp, ES) && !/missing/.test(e0), e0 + ' -> ' + await tops(mp, ES));
    // before the index came the note sat right under the links; the details go in between and the note ends the card under them
    ok('J … the details go in between the 查行情 links and the note, which moves down by the room they take and still ends the card', le0.order === 'thumb > div > row > twrow > market > note.market-note' && near(le0.nT - le0.mB, le0.gap) && le1.order === CARD_FIG && near(le1.mB, le0.mB) && noteUnder(le1, le0) && near(le1.nT - le0.nT, le1.dB - le0.mB),
      le0.order + ' -> ' + le1.order + ' ' + JSON.stringify({ linksEnd: [le0.mB, le1.mB], note: [le0.nT, le1.nT], details: [le1.dT, le1.dB], gap: le1.gap }));
  });

  // --- the same photo is scanned again (another recognition type) and gives another first result while the first one's catalogue file is still on its way
  await part('rescan while the catalogue file is loading', async () => {
    // the first result (st260) lives in fig/st-1.json, which hangs and then fails; the second (st003) in fig/st-0.json, which is slow but fine
    const run = async (hang, afterCard) => {
      reset(); useCat(); cat.delay = 3200; apiDelay = 50;
      const x = await mkJ();                                                                                                    // a context of its own: the chosen recognition type is remembered
      await x.route('**/data/fig/st-1.json', async route => { cat.hits.push('fig/st-1.json'); await new Promise(res => setTimeout(res, hang)); await route.abort('failed').catch(() => {}); });
      fakeItems = [item('st260', 'Other File', 0.9)];
      const q = await x.newPage(); await openScan(q); await spy(q);
      const n0 = reqs.length; await pick(q);
      for (let t = Date.now(); cat.hits.indexOf('fig/st-1.json') < 0 && Date.now() - t < 8000;) await q.waitForTimeout(15);      // the first result is in and its file has been asked for
      if (afterCard) await q.waitForSelector('#results .match');                                                               // … and its card is on screen with 查詢…
      const first = await seen(q) + '|' + await q.evaluate(() => (document.querySelector('#results .match h2') || {}).textContent || 'no card yet');
      fakeItems = [will]; const n1 = reqs.length;
      await q.locator('.chip:has(input[value="fig"])').fastClick();                                                             // another type: the same photo is sent again
      for (let t = Date.now(); reqs.length === n1 && Date.now() - t < 8000;) await q.waitForTimeout(15);
      await q.waitForFunction(() => (document.querySelector('#results .match h2') || {}).textContent === 'Will Byers', null, { timeout: 8000 }).catch(() => {});
      const atCard = await block(q);
      await details(q, 9000); await q.waitForTimeout(300);
      const out = { first, atCard, seen: await seen(q), end: (await block(q)).slice(0, 40), kv: await kv(q), h2: await q.evaluate(() => (document.querySelector('#results .match h2') || {}).textContent), retry: await q.locator('#results [data-act="info-retry"]').count(),
        scans: reqs.length - n0, files: cat.hits.filter(h => /^fig\//.test(h)).join(), mode: last().url.split('/').slice(-2).join('/') };
      await x.close();
      return out;
    };
    const fine = d => d.atCard === LOADING + '|0' && !/讀不到/.test(d.seen) && /msg:查詢年份、套組和零件清單… > full$/.test(d.seen) && d.kv === WILL_KV && d.h2 === 'Will Byers' && d.retry === 0 && d.scans === 2 && d.files === 'fig/st-1.json,fig/st-0.json' && d.mode === 'figs/';
    const r1 = await run(1300, false);
    ok('J rescan before the first card is drawn, the first result\'s file then fails: the new result shows 查詢… and then its details, never 讀不到… with a retry', fine(r1) && r1.first === '|no card yet' && r1.seen === 'msg:' + LOADING + ' > full', JSON.stringify(r1));
    const r2 = await run(2600, true);
    ok('J rescan after the first card was drawn with 查詢…, the first result\'s file then fails: the new result is not marked 讀不到… either', fine(r2) && r2.first === 'msg:' + LOADING + '|Other File', JSON.stringify(r2));
  });

  // --- a catalogue file that never answers: the card must not sit on 查詢… for ever (the page gives up on a file after 12 s)
  await part('catalogue file that never answers', async () => {
    useCat(); apiDelay = 50;
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage();
    let asked = 0, t0 = 0; const held = [];
    await x.route('**/data/fig/st-0.json', async route => { asked++; cat.hits.push('fig/st-0.json');
      if (asked === 1) { t0 = Date.now(); held.push(route); return; }                                   // the first request gets no answer at all
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(shard) }); });
    fakeItems = [will, dustin]; await openScan(q); await spy(q); await scanBy(q, () => pick(q));
    const WHERE = ABOVE.concat(['.detail'], NOTE, BELOW);
    await q.locator('.match [data-act="add"]').focus();
    const early = await block(q), w0 = await tops(q, WHERE);
    await q.waitForSelector('#results .detail [data-act="info-retry"]', { timeout: 17000 }).catch(() => {});
    const waited = Date.now() - t0, gaveUp = await block(q), w1 = await tops(q, WHERE);
    ok('J a catalogue file that never answers: the card shows 查詢… and about 12 s later says the data cannot be read and offers 再試一次', early === LOADING + '|0' && gaveUp === TROUBLE + '|1' && waited > 11500 && waited < 15500 && await seen(q) === 'msg:' + LOADING + ' > msg:' + TROUBLE && asked === 1,
      early + ' -> ' + gaveUp + ' after ' + waited + ' ms, requests ' + asked);
    ok('J … the line changes in place: nothing on the page moves and focus stays on 加入收藏', w0 === w1 && !/missing/.test(w0) && await focusOf(q) === 'BUTTON[add:0]', await focusOf(q) + ' :: ' + w0 + ' -> ' + w1);
    await q.click('#results .detail [data-act="info-retry"]'); await details(q);
    ok('J … and 再試一次 asks for the file again and brings the details', asked === 2 && await kv(q) === WILL_KV && await q.locator('#results .detail .plist li').count() === 4, asked + ' requests, ' + await kv(q));
    for (const r of held) await r.abort().catch(() => {});
  });

  // --- K. a scanned figure whose data file cannot be read: what a screen reader is told (what the card shows is checked in part F)
  await part('data file cannot be read: what is announced', async () => {
    const y = await mkJ();
    const other = item('st260', 'Other File', 0.9), RESULT = '找到 1 個可能的結果，最可能是 Other File，相似度 90%', LOST = '讀不到年份和清單，可以按「再試一次」', AGAIN = '還是讀不到，可能是網路不穩', GOT = '年份和清單已經補上';
    const st260 = { colors: {}, parts: {}, figs: { st260: { rb: 'fig-000260', name: 'n', year: 2021, theme: 'Stranger Things', nsets: 0, parts: [], sets: [] } } };
    const RETRY = '#results .detail [data-act="info-retry"]', KV260 = '年份=2021|主題=Stranger Things|編號=st260|Rebrickable 名稱=n';
    // 1. the file fails at once: the card is drawn with 讀不到… from the start, and the one sentence says it all
    useCat(); cat.mode = 'fail'; fakeItems = [other];
    const r = await y.newPage(); await openScan(r); await hear(r); await scanBy(r, () => pick(r)); await r.waitForTimeout(3400);       // long enough for a second, separate announcement to show up if there were one
    const s1 = await said(r);
    ok('J a scan whose data file fails at once: the result sentence is said whole and ends with 讀不到年份和清單，可以按「再試一次」; nothing else follows', s1 === '辨識中 > ' + RESULT + '。' + LOST && await block(r) === TROUBLE + '|1' && await srOk(r), 'announced: "' + s1 + '" card: ' + await block(r));
    cat.delay = 300; await hear(r); await r.click(RETRY);
    const s1b = await heard(r); await r.waitForTimeout(400);
    ok('J … 再試一次 that fails again announces 還是讀不到，可能是網路不穩 (once), and focus is on 再試一次', s1b === AGAIN && await said(r) === AGAIN && await focusOf(r) === 'BUTTON[info-retry]' && await block(r) === TROUBLE + '|1', 'announced: "' + await said(r) + '" focus ' + await focusOf(r));
    useCat(); cat.files['fig/st-1.json'] = st260; cat.delay = 300; await hear(r); await r.click(RETRY); await details(r);
    const s1c = await heard(r);
    ok('J … 再試一次 that works announces 年份和清單已經補上', s1c === GOT && await kv(r) === KV260, 'announced: "' + s1c + '" ' + await kv(r));
    await r.close();
    // 2. the file fails after the card is up (it takes longer than the 1.5 s the card waits for it)
    useCat(); cat.mode = 'fail'; cat.delay = 2300; fakeItems = [other];
    const p = await y.newPage(); await openScan(p); await hear(p); await spy(p); await scanBy(p, () => pick(p));
    const early = await block(p);
    await p.waitForFunction(() => window.__said.length >= 3, null, { timeout: 9000 }).catch(() => {}); await p.waitForTimeout(3200);     // … and nothing more may follow
    const s2 = await said(p), at2 = await saidAt(p), gap2 = at2.length > 2 ? at2[2] - at2[1] : -1;
    ok('J a scan whose data file fails after the card is up: the card says 查詢… and then 讀不到… with 再試一次; the result sentence is said whole, and 讀不到年份和清單，可以按「再試一次」 follows on its own, at least 2 s later, once',
      early === LOADING + '|0' && await seen(p) === 'msg:' + LOADING + ' > msg:' + TROUBLE && s2 === '辨識中 > ' + RESULT + ' > ' + LOST && gap2 >= 2000 && await srOk(p), 'announced: "' + s2 + '", the last one ' + gap2 + ' ms after the result sentence; card: ' + early + ' -> ' + await block(p));
    cat.delay = 300; await hear(p); await p.click(RETRY);
    const s2b = await heard(p); await p.waitForTimeout(400);
    ok('J … there too 再試一次 that fails again announces 還是讀不到，可能是網路不穩 and focus is on 再試一次', s2b === AGAIN && await said(p) === AGAIN && await focusOf(p) === 'BUTTON[info-retry]', 'announced: "' + await said(p) + '" focus ' + await focusOf(p));
    await p.close();
    // 3. … and the reader presses 再試一次 before that second sentence is due, and this time the file is read: 讀不到… must not be said about details that are on the card
    useCat(); cat.mode = 'fail'; cat.delay = 2300; fakeItems = [other];
    const p3 = await y.newPage(); await openScan(p3); await hear(p3); await scanBy(p3, () => pick(p3));
    await p3.waitForSelector(RETRY, { timeout: 9000 }).catch(() => {});
    useCat(); cat.files['fig/st-1.json'] = st260;
    await p3.locator(RETRY).fastClick(); await details(p3); await p3.waitForTimeout(4200);
    const s3 = await said(p3);
    ok('J … when 再試一次 is pressed before that sentence is due and the file is read this time, only 年份和清單已經補上 is announced: 讀不到… is not said afterwards', s3 === '辨識中 > ' + RESULT + ' > ' + GOT && await kv(p3) === KV260, 'announced: "' + s3 + '" ' + await kv(p3));
  });

  // --- L. the second candidate scores almost as high as the first: the warning sits on the card, with a way to the other candidates
  await part('a close second place', async () => {
    useCat(); apiDelay = 50;
    const first = item('st003', 'Will Byers', 0.82, { category: 'Stranger Things' }), second = item('st004', 'Dustin Henderson', 0.78, { category: 'Stranger Things' }), third = item('st006', 'Lucas Sinclair', 0.6, { category: 'Stranger Things' });
    const CARD_CLOSE = 'thumb > div > row > note.close-note > twrow > market > detail > note.market-note';
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage();
    const note = page => page.evaluate(() => { const box = document.querySelector('#results'), card = box.querySelector('.match'), n = box.querySelector('.close-note'), b = n && n.querySelector('button'), sp = n && n.querySelector('span'), r = e => e.getBoundingClientRect();
      const row = card && card.querySelector(':scope > .row'), tw = card && card.querySelector(':scope > .twrow'), h = box.querySelector('#altsHead');
      return { n: box.querySelectorAll('.close-note').length, where: !n ? '' : n.parentElement === card ? 'card' : 'in ' + n.parentElement.tagName, tag: n ? n.tagName + '.' + n.className.replace(/ /g, '.') : '', text: sp ? sp.textContent : '',
        between: !!n && !!row && !!tw && n.previousElementSibling === row && n.nextElementSibling === tw && r(n).top >= r(row).bottom && r(n).bottom <= r(tw).top && r(n).height > 0 && r(n).left >= r(card).left && r(n).right <= r(card).right,
        btn: b ? b.tagName + '|' + b.textContent + '|' + b.dataset.act + '|' + b.type : '', btnH: b ? Math.round(r(b).height * 10) / 10 : 0, btnIn: !!b && r(b).right <= r(card).right && r(b).left >= r(card).left,
        loose: Array.from(box.querySelectorAll('p')).filter(e => /第二名/.test(e.textContent) && !e.closest('.match')).length, mentions: (box.textContent.match(/第二名/g) || []).length,
        toAlts: box.querySelectorAll('[data-act="to-alts"]').length, head: h ? h.tagName + '|' + h.textContent + '|' + h.getAttribute('tabindex') : 'no #altsHead' }; });
    fakeItems = [first, second, third];
    await openScan(q); await hear(q); await scanBy(q, () => pick(q)); await details(q); await q.waitForTimeout(300);
    const n1 = await note(q), lay1 = await lay(q), say1 = await said(q);
    ok('J close second (82 % / 78 %): the warning is inside the result card (p.close-note), between the row of buttons and the price row, and names the second candidate\'s number',
      n1.n === 1 && n1.where === 'card' && n1.tag === 'P.note.close-note' && n1.text === '第二名的分數很接近（st004），常見於同一個角色的不同版本。' && n1.between && lay1.order === CARD_CLOSE, JSON.stringify(n1) + ' ' + lay1.order);
    ok('J close second: the old paragraph after the card is gone: 第二名 is mentioned once on the page, inside the card', n1.loose === 0 && n1.mentions === 1, 'outside the card: ' + n1.loose + ', mentions: ' + n1.mentions);
    ok('J close second: the warning has a button 對照圖片, at least 44 px high, inside the card', n1.btn === 'BUTTON|對照圖片|to-alts|button' && n1.btnH >= 43.5 && n1.btnIn && n1.toAlts === 1, n1.btn + ' ' + n1.btnH + ' px');
    ok('J close second: the announcement ends with 第二名的分數很接近，請對照', say1 === '辨識中 > 找到 3 個可能的結果，最可能是 Will Byers，相似度 82%。第二名的分數很接近，請對照' && await srOk(q), 'announced: "' + say1 + '"');
    const where = () => q.evaluate(() => { const h = document.querySelector('#altsHead'); if (!h) return { none: true }; const r = h.getBoundingClientRect(), e = document.elementFromPoint(r.left + 20, r.top + r.height / 2), li = document.querySelector('#results .alts li'), l = li ? li.getBoundingClientRect() : null;
      return { y: Math.round(scrollY), top: Math.round(r.top), bottom: Math.round(r.bottom), bar: Math.round(document.querySelector('.tabbar').getBoundingClientRect().top), btn: Math.round(document.querySelector('.tabbar a.scan').getBoundingClientRect().top), focus: document.activeElement === h, hit: e === h, firstTop: l ? Math.round(l.top) : null }; });
    const w0 = await where();
    await q.click('#results [data-act="to-alts"]'); await q.waitForTimeout(350);
    const w1 = await where();
    ok('J close second: 對照圖片 scrolls 其他可能 into view (h2#altsHead ends up inside the window above the tab bar and its round button, nothing on top of it, the first candidate right under it) and gives that heading focus',
      n1.head === 'H2|其他可能|-1' && w0.top >= w0.bar && !w0.focus && w1.y > w0.y && w1.top >= 0 && w1.btn < w1.bar && w1.bottom <= w1.btn && w1.hit && w1.focus && await focusOf(q) === 'H2#altsHead' && w1.firstTop >= w1.bottom && w1.firstTop < w1.btn, JSON.stringify({ before: w0, after: w1 }));
    // a double tap on 對照圖片: the page moves under the finger, so the second tap must not count
    let dbl = null; const gaps = [];
    for (let n = 0; n < 4 && !dbl; n++) {
      const p = await x.newPage(); await openScan(p); await scanBy(p, () => pick(p)); await details(p); await p.waitForTimeout(450);
      const g = await p.evaluate(() => { window.__clk = [];
        window.addEventListener('click', e => { const a = e.target.closest ? e.target.closest('a, button') : null, rec = { t: performance.now(), on: a ? (a.dataset.act || a.getAttribute('href') || a.tagName) : e.target.tagName, let: null }; window.__clk.push(rec); setTimeout(() => { rec.let = !e.defaultPrevented; }, 0); }, true);
        const b = document.querySelector('#results [data-act="to-alts"]'); if (!b) return null; const c = b.getBoundingClientRect(); return { x: Math.round(c.left + c.width / 2), y: Math.round(c.top + c.height / 2) }; });
      if (!g) { dbl = { err: 'no 對照圖片 button' }; await p.close(); break; }
      await p.touchscreen.tap(g.x, g.y); await p.waitForTimeout(60); await p.touchscreen.tap(g.x, g.y); await p.waitForTimeout(450);
      const a = await p.evaluate(g => { const c = window.__clk, e = document.elementFromPoint(g.x, g.y), u = e && e.closest('a, button');
        return { gap: c.length > 1 ? Math.round(c[1].t - c[0].t) : -1, clicks: c.map(k => k.on + (k.let ? '' : ' (swallowed)')).join(' ; '), under: u ? (u.dataset.act || u.getAttribute('href')) : (e ? e.tagName : 'nothing'), hash: location.hash, y: Math.round(scrollY),
          col: localStorage.getItem('mfs.collection'), build: localStorage.getItem('mfs.build'), focus: (document.activeElement || {}).id || '', dlg: document.querySelectorAll('dialog[open]').length, head: (document.querySelector('#resHead') || {}).textContent }; }, g);
      gaps.push(a.gap);
      if (a.gap >= 0 && a.gap < 300) dbl = a;              // both taps came inside the moment the page protects; slower ones say nothing, try again
      await p.close();
    }
    ok('J close second: a double tap on 對照圖片 scrolls once and the second tap, which lands on whatever has moved under the finger, does nothing (nothing added or ticked, no look-up opened)',
      !!dbl && !dbl.err && /^to-alts ; .+ \(swallowed\)$/.test(dbl.clicks) && dbl.y > 0 && dbl.hash === '#scan' && dbl.col === null && dbl.build === null && dbl.dlg === 0 && dbl.head === '最可能的結果', dbl ? JSON.stringify(dbl) : 'the two taps never came within 300 ms of each other (' + gaps.join() + ' ms)');
    // second place well behind: none of it
    fakeItems = [first, item('st004', 'Dustin Henderson', 0.6, { category: 'Stranger Things' })];
    // the page says 辨識中 60 ms after a scan starts and a newer sentence replaces one that is not out yet. This figure's file is in memory by now, so nothing but the service is waited for:
    // with its 50 ms the result came 55 to 75 ms after the start and 辨識中 was said in some runs and not in others. The service takes 200 ms for this scan.
    apiDelay = 200;
    await q.click('[data-act="retake"]'); await q.waitForTimeout(250); await hear(q); await scanBy(q, () => pick(q)); await details(q); await q.waitForTimeout(300);
    const n2 = await note(q), lay2 = await lay(q), say2 = await said(q);
    ok('J second place well behind (82 % / 60 %): no warning on the card or after it, no 對照圖片 button, and the announcement ends with the score', n2.n === 0 && n2.toAlts === 0 && n2.mentions === 0 && lay2.order === CARD_FIG && n2.head === 'H2|其他可能|-1' && say2 === '辨識中 > 找到 2 個可能的結果，最可能是 Will Byers，相似度 82%',
      JSON.stringify({ notes: n2.n, buttons: n2.toAlts, mentions: n2.mentions, head: n2.head }) + ' ' + lay2.order + ' announced: "' + say2 + '"');
  });

  // --- M. the names in the list of other candidates: a figure or set the catalogue covers opens inside the app, everything else goes to BrickLink in a new tab
  await part('candidate names', async () => {
    useCat(); apiDelay = 50;
    const brick = item('3001', 'Brick 2 x 4', 0.55, { type: 'part', category: 'Brick', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001' }] });
    const box75810 = item('75810-1', 'The Upside Down', 0.52, { type: 'set', category: 'Stranger Things', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1' }] });
    // every candidate row: the whole text of the name, the part of it that is on screen, the part only a screen reader gets, where it goes, and how tall the link is
    const names = page => page.evaluate(() => Array.from(document.querySelectorAll('#results .alt')).map(li => { const nm = li.querySelector('.nm'), a = nm.querySelector('a'); if (!a) return 'no link: ' + nm.textContent;
      const sr = a.querySelector(':scope > .sr-only'), cs = sr && getComputedStyle(sr), b = sr && sr.getBoundingClientRect(), unseen = !!sr && cs.position === 'absolute' && cs.overflow === 'hidden' && b.width <= 1 && b.height <= 1, h = a.getBoundingClientRect().height;
      return [a.textContent, Array.from(a.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join(''), sr ? sr.textContent + (unseen ? '' : ' (not hidden)') : 'no hidden text', a.getAttribute('href'), a.getAttribute('target') || 'no target', a.getAttribute('rel') || 'no rel',
        h >= 43.5 ? 'tall enough' : 'only ' + Math.round(h * 10) / 10 + ' px high', nm.children.length === 1 && nm.textContent === a.textContent ? 'whole name' : 'not the whole name'].join(' | '); }));
    const IN_APP = (name, id) => [name + '（看完整資料）', name, '（看完整資料）', '#find=' + id, 'no target', 'no rel', 'tall enough', 'whole name'].join(' | ');
    const TO_BL = (name, url) => [name + ' ↗（在新分頁開啟 BrickLink）', name + ' ↗', '（在新分頁開啟 BrickLink）', url, '_blank', 'noopener noreferrer', 'tall enough', 'whole name'].join(' | ');
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage();
    const tabs = []; x.on('page', pg => tabs.push(pg.url()));
    fakeItems = [will, item('st005', 'Mike Wheeler', 0.71, { category: 'Stranger Things' }), dustin, brick, box75810];
    await openScan(q); await scanBy(q, () => pick(q)); await details(q); await q.waitForTimeout(300);
    const rows1 = await names(q);
    ok('J candidates: the name of a figure (the catalogue covers figures) is a link to #find=<number> that stays in this tab (no target), at least 44 px high, with （看完整資料） for screen readers only and no arrow',
      rows1.length === 4 && rows1[0] === IN_APP('Mike Wheeler', 'st005') && rows1[1] === IN_APP('Dustin Henderson', 'st004'), rows1.slice(0, 2).join(' ;; '));
    ok('J candidates: the name of a part, and of a set while the catalogue has no set files, links to BrickLink in a new tab, with ↗ and （在新分頁開啟 BrickLink） for screen readers only',
      rows1[2] === TO_BL('Brick 2 x 4', 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001') && rows1[3] === TO_BL('The Upside Down', 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1'), rows1.slice(2).join(' ;; '));
    // tap the name: the full card of that figure; Back: the scan result again, scrolled to where it was
    const link = q.locator('#results .alt .nm a').first();
    await link.scrollIntoViewIfNeeded(); await q.waitForTimeout(200);
    const spot = () => q.evaluate(() => { const top = s => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top) : s + ':missing'; }; return [Math.round(scrollY), top('#shotImg'), top('#results .match h2'), top('#results .alt .nm a')].join('/'); });
    const s0 = await spot(), y0 = await q.evaluate(() => Math.round(scrollY));
    await link.click(); await q.waitForSelector('#results .match.typed', { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(450);
    const st1 = await state(q), c1 = await q.evaluate(() => ({ h2: (document.querySelector('#results .match h2') || {}).textContent, tags: Array.from(document.querySelectorAll('#results .match .meta .tag')).map(e => e.textContent).join('|'), box: document.querySelector('#findQ').value, y: Math.round(scrollY), sets: document.querySelectorAll('#results .detail .slist li').length }));
    ok('J candidates: a tap on that name shows the figure\'s full card in the app (年份, 主題, 套組, 編號, parts and sets), from the top of the page, in the same tab',
      st1.hash === '#find=st005' && st1.title === '查編號' && st1.head === '編號查詢的結果' && st1.typed && st1.finding && st1.rows === 1 && c1.sets === 8 && c1.h2 === 'Mike Wheeler, Dark Blue Jacket' && c1.tags === 'st005|人偶|Stranger Things' && c1.box === 'st005' && c1.y === 0 &&
      await kv(q) === '年份=2019|主題=Stranger Things|套組=13 個|編號=st005' && tabs.length === 0 && x.pages().length === 1, JSON.stringify(st1) + ' ' + JSON.stringify(c1) + ' ' + await kv(q) + ' tabs ' + tabs.length);
    await q.goBack(); await q.waitForTimeout(700);
    const st2 = await state(q), s2 = await spot();
    ok('J candidates: Back returns to the scan result with its photo, scrolled to where it was (photo, card and candidate rows are where they were)',
      st2.hash === '#scan' && st2.head === '最可能的結果' && !st2.typed && !st2.finding && st2.title === '掃描' && st2.photo === 'shot:blob:' && st2.rows === 4 && y0 > 0 && s2 === s0 && !/missing/.test(s0) && (await names(q)).join('\n') === rows1.join('\n'), JSON.stringify(st2) + ' scroll/photo/card/candidate ' + s0 + ' -> ' + s2);
    // a figure the catalogue does not have: its name opens the look-up all the same, which says so and offers BrickLink; Back returns here too
    await q.locator('#results .alt .nm a').nth(1).scrollIntoViewIfNeeded(); await q.waitForTimeout(200);
    const s3 = await spot();
    await q.locator('#results .alt .nm a').nth(1).click(); await q.waitForFunction(() => /找不到/.test((document.querySelector('#resHead') || {}).textContent || ''), null, { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(450);
    const miss = await q.evaluate(() => ({ hash: location.hash, head: (document.querySelector('#resHead') || {}).textContent, links: Array.from(document.querySelectorAll('#results .card a')).map(a => a.textContent + ' ' + a.getAttribute('href') + ' ' + (a.getAttribute('target') || '')).join(' ; '), back: (document.querySelector('#results .actions a') || {}).textContent }));
    await q.goBack(); await q.waitForTimeout(700);
    ok('J candidates: a figure the catalogue does not have (st004): the name opens the look-up, which says 目錄裡找不到「st004」 and offers a BrickLink search for that number; Back returns to the scan result where it was',
      miss.hash === '#find=st004' && miss.head === '目錄裡找不到「st004」' && miss.links.indexOf('到「搜尋」用名稱找 #search=st004  ; 到 BrickLink 搜尋 ↗ https://www.bricklink.com/v2/search.page?q=st004 _blank') === 0 && miss.back === '回到剛才的掃描結果' && (await state(q)).head === '最可能的結果' && await spot() === s3, JSON.stringify(miss) + ' ' + s3 + ' -> ' + await spot());
    // no catalogue at all: every name goes to BrickLink
    reset(); apiDelay = 50; fakeItems = [will, dustin, brick];
    const x2 = await mkJ({ hasTouch: true }); const q2 = await x2.newPage();
    await openScan(q2); await scanBy(q2, () => pick(q2)); await q2.waitForTimeout(500);
    const rows2 = await names(q2);
    ok('J candidates without any catalogue: a figure\'s name links to BrickLink in a new tab, with ↗ and the hidden text, like a part\'s',
      rows2.length === 2 && rows2[0] === TO_BL('Dustin Henderson', 'https://www.bricklink.com/v2/catalog/catalogitem.page?M=st004') && rows2[1] === TO_BL('Brick 2 x 4', 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001') && await q2.locator('#results .detail').count() === 0 && cat.hits.join() === 'meta.json', rows2.join(' ;; ') + ' ' + cat.hits.join());
  });

  // --- N. the edit window: the way to the full details sits right under the title; a save that is refused shows its message
  await part('edit window: the button under the title, a refused save on a short screen', async () => {
    useCat(); cat.meta = { figs: 3, files: 1, sets: 1, source: 'Rebrickable', updated: '2026-12-24' };
    cat.files['set/n-303.json'] = { sets: { '75810-1': { name: 'The Upside Down', year: 2019, theme: 'Stranger Things', np: 2287, nfigs: 1, figs: [['st003', 'Will Byers', 1, '']] } } };
    // a short window (a phone with the browser's bars and the keyboard's suggestion row showing): the edit window is taller than the screen and scrolls
    const x = await mkJ({ hasTouch: true, viewport: { width: 390, height: 560 } }); const q = await x.newPage();
    await q.goto(URL0 + '#collection');
    await q.evaluate(() => localStorage.setItem('mfs.collection', JSON.stringify([{ key: 'set:75810', id: '75810', type: 'set', name: 'Upside Down box', qty: 3 }])));
    await q.reload(); await q.waitForSelector('.grid .item');
    const before = await q.evaluate(() => localStorage.getItem('mfs.collection'));
    await q.click('.item .open[data-key="set:75810"]'); await q.waitForSelector('#iInfo [data-act="info-row"]', { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(450);
    const slot = await q.evaluate(() => { const s = document.querySelector('#iInfo'), f = document.querySelector('#formItem'), d = document.querySelector('#dlgItem'), r = e => e.getBoundingClientRect(), prev = s.previousElementSibling, next = s.nextElementSibling, b = s.querySelector('button'), lab = next && next.querySelector('label');
      return { order: Array.from(f.children).map(e => e.id || e.className.split(' ')[0] || e.tagName.toLowerCase()).join(' > '), prev: prev ? prev.className + (prev.querySelector('#dlgItemTitle') ? ' (with the title)' : '') : 'nothing', next: lab ? lab.textContent + (next.querySelector('#iName') ? '' : ' (not the name field)') : 'no field',
        shown: !s.hidden, btn: b ? b.textContent + '|' + b.dataset.act + '|' + b.dataset.id : 'no button', h: r(s).height, under: !!prev && r(s).top >= r(prev).bottom, above: !!next && r(s).bottom <= r(next).top,
        inView: r(s).top >= r(d).top && r(s).bottom <= r(d).bottom && r(s).bottom <= innerHeight, scrolls: d.scrollHeight - d.clientHeight, top: d.scrollTop }; });
    ok('J edit window: the slot for 看完整資料 (#iInfo) comes directly after the title row and directly before the 名稱 field, in the markup and on screen, and is in view when the window opens',
      slot.order === 'dlg-head > iInfo > field > two > field > two > field > field > itemErr > dlg-foot' && slot.prev === 'dlg-head (with the title)' && slot.next === '名稱' && slot.shown && slot.btn === '看完整資料與開價|info-row|75810-1' && slot.h === 44 && slot.under && slot.above && slot.inView && slot.top === 0, JSON.stringify(slot));
    // 數量 0 cannot be saved. The button is at the top of the window, the message near its bottom: it has to be brought into view
    await q.fill('#iQty', '0'); await q.fill('#iNote', '盒損');
    await q.evaluate(() => { document.querySelector('#dlgItem').scrollTop = 0; }); await q.waitForTimeout(100);          // the reader scrolls back up to the button
    const err0 = await q.evaluate(() => { const d = document.querySelector('#dlgItem'), foot = document.querySelector('#formItem .dlg-foot'); return { top: d.scrollTop, scrolls: d.scrollHeight - d.clientHeight, footBelow: Math.round(foot.getBoundingClientRect().top - d.getBoundingClientRect().bottom) }; });
    await q.click('#iInfo [data-act="info-row"]'); await q.waitForTimeout(500);
    const inv = await q.evaluate(() => { const d = document.querySelector('#dlgItem'), e = document.querySelector('#itemErr'), r = e.getBoundingClientRect(), b = d.getBoundingClientRect(), hit = r.height ? document.elementFromPoint(r.left + Math.min(20, r.width / 2), r.top + r.height / 2) : null;
      return { open: d.open, err: e.hidden ? '' : e.textContent, hash: location.hash, note: document.querySelector('#iNote').value, top: Math.round(d.scrollTop), box: [Math.round(r.top), Math.round(r.bottom)], win: [Math.round(b.top), Math.round(b.bottom)], vh: innerHeight,
        inWin: r.height > 0 && r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5 && r.top >= 0 && r.bottom <= innerHeight, hit: hit === e }; });
    ok('J edit window on a short screen: a save refused through 看完整資料 (數量 0) leaves the window open, opens nothing, and its message 數量要是 1 到 99999 的整數。 is scrolled into the visible part of the window',
      err0.top === 0 && err0.scrolls > 100 && err0.footBelow > 0 && inv.open === true && inv.err === '數量要是 1 到 99999 的整數。' && inv.hash === '#collection' && inv.note === '盒損' && inv.inWin && inv.hit && inv.top > 0 && await q.evaluate(() => localStorage.getItem('mfs.collection')) === before,
      JSON.stringify({ before: err0, after: inv }));
    // the same through 儲存 itself, from the top of the window again (Enter in a field): the message is brought into view as well
    await q.evaluate(() => { document.querySelector('#dlgItem').scrollTop = 0; document.querySelector('#itemErr').hidden = true; }); await q.waitForTimeout(100);
    await q.focus('#iName'); await q.evaluate(() => { document.querySelector('#dlgItem').scrollTop = 0; }); await q.waitForTimeout(600); await q.keyboard.press('Enter'); await q.waitForTimeout(400);
    const inv2 = await q.evaluate(() => { const d = document.querySelector('#dlgItem'), e = document.querySelector('#itemErr'), r = e.getBoundingClientRect(), b = d.getBoundingClientRect(); return { open: d.open, err: e.hidden ? '' : e.textContent, inWin: r.height > 0 && r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5 && r.bottom <= innerHeight, top: Math.round(d.scrollTop) }; });
    ok('J edit window on a short screen: Enter in the 名稱 field at the top with 數量 0: same, the message is brought into view', inv2.open === true && inv2.err === '數量要是 1 到 99999 的整數。' && inv2.inWin && inv2.top > 0, JSON.stringify(inv2));
  });

  // --- O. a collection row saved under another spelling of the number (75810 for 75810-1, sw585 for sw0585) counts as owned
  await part('rows saved under another spelling count as owned', async () => {
    useCat(); apiDelay = 50; cat.meta = { figs: 3, files: 2, sets: 1, source: 'Rebrickable', updated: '2026-12-24' };
    cat.files['fig/sw-2.json'] = { colors: {}, parts: {}, figs: { sw0585: { rb: 'fig-000585', name: 'Rey', year: 2015, theme: 'Star Wars', nsets: 0, parts: [], sets: [] } } };
    cat.files['set/n-303.json'] = { sets: { '75810-1': { name: 'The Upside Down', year: 2019, theme: 'Stranger Things', np: 2287, nfigs: 1, figs: [['st003', 'Will Byers', 1, '']] } } };
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage();
    await openScan(q);
    // the short spelling pln010 comes first in the collection: a card for pln0010 must still use its own row
    const ROWS = [{ id: 'pln010', type: 'fig', name: 'Pilot, as typed', qty: 5 }, { id: 'pln0010', type: 'fig', name: 'Pilot', qty: 7 }, { id: '75810', type: 'set', name: 'Upside Down box', qty: 3 }, { id: 'sw585', type: 'fig', name: 'Rey as typed', qty: 2 }];
    await q.evaluate(rows => localStorage.setItem('mfs.collection', JSON.stringify(rows.map(r => Object.assign({ key: r.type + ':' + r.id }, r)))), ROWS); await q.reload();
    const col = () => q.evaluate(() => (JSON.parse(localStorage.getItem('mfs.collection')) || []).map(r => r.key + ' x' + r.qty).join(', '));
    const card = () => q.evaluate(() => { const m = document.querySelector('#results .match'), a = m && m.querySelector('[data-act="add"]'), e = m && m.querySelector('[data-act="edit"]');
      return [m ? (m.querySelector('.tag.id') || {}).textContent : 'no card', a ? a.textContent : 'no add button', e ? e.dataset.key : 'no edit button'].join(' | '); });
    // tap 填單價、新舊與備註 and say which row the window shows; then close it
    const editRow = async () => { await q.click('.match [data-act="edit"]'); await q.waitForSelector('#dlgItem[open]', { timeout: 4000 }).catch(() => {}); await q.waitForTimeout(450);
      const v = await q.evaluate(() => document.querySelector('#dlgItem').open ? [document.querySelector('#dlgItemTitle').textContent, document.querySelector('#iId').value, document.querySelector('#iName').value, document.querySelector('#iQty').value].join(' | ') : 'window not open');
      if (await q.locator('#dlgItem[open]').count()) { await q.click('#dlgItem [data-act="close-dlg"]'); await q.waitForTimeout(450); }
      return v; };
    // tap the card's add button, then 復原 on the toast: what the collection, the card and the toast say after each
    const addUndo = async () => { await q.click('.match [data-act="add"]'); await q.waitForTimeout(250);
      const a = { col: await col(), card: await card(), toast: await q.locator('#toastMsg').textContent(), undo: await q.locator('#toast.on #toastAct').count() ? await q.locator('#toastAct').textContent() : 'no button' };
      await q.click('#toastAct'); await q.waitForTimeout(250);
      return Object.assign(a, { col2: await col(), card2: await card(), focus: await focusOf(q) }); };
    const START = 'fig:pln010 x5, fig:pln0010 x7, set:75810 x3, fig:sw585 x2';
    // the figure, from a photo
    fakeItems = [item('sw0585', 'Rey', 0.9, { category: 'Star Wars' }), item('pln0010', 'Pilot', 0.6, { category: 'Planes' })];
    await scanBy(q, () => pick(q)); await details(q); await q.waitForTimeout(300);
    const f0 = await card(), fAlt = await q.evaluate(() => { const li = document.querySelector('#results .alt'); return li ? li.querySelector('.sub').textContent + ' | ' + li.querySelector('[data-act="add"]').textContent : 'no candidate'; });
    ok('J a row saved as sw585 x2: the card of sw0585 (recognised from a photo) says 再加 1 個（已有 2） and its edit button is for THAT row', await col() === START && f0 === 'sw0585 | 再加 1 個（已有 2） | fig:sw585', f0 + ' :: ' + await col());
    const fEdit = await editRow();
    ok('J … 填單價、新舊與備註 opens the sw585 row itself', fEdit === '編輯收藏 | sw585 | Rey as typed | 2', fEdit);
    const fAdd = await addUndo();
    ok('J … 再加 1 個 raises that row to 3 (no second row for sw0585), card and toast say 3; 復原 takes it back to 2',
      fAdd.col === 'fig:pln010 x5, fig:pln0010 x7, set:75810 x3, fig:sw585 x3' && fAdd.card === 'sw0585 | 再加 1 個（已有 3） | fig:sw585' && fAdd.toast === '已加入收藏：Rey（共 3 個）' && fAdd.undo === '復原' && fAdd.col2 === START && fAdd.card2 === f0 && fAdd.focus === 'BUTTON[add:0]', JSON.stringify(fAdd));
    ok('J an exact row wins over another spelling: the candidate pln0010 counts its own row (x7), not the pln010 row (x5) that comes first', fAlt === 'pln0010・人偶・60%・已有 7 | 再加 1 個：Pilot', fAlt);
    // the set, typed into the number box the short way
    await q.fill('#findQ', '75810'); await q.press('#findQ', 'Enter'); await q.waitForSelector('#results .match.typed', { timeout: 6000 }).catch(() => {}); await q.waitForTimeout(450);
    const s0 = await card();
    ok('J a row saved as 75810 x3: the card of 75810-1 (looked up by typing 75810) says 再加 1 個（已有 3） and its edit button is for THAT row', (await state(q)).hash === '#find=75810-1' && s0 === '75810-1 | 再加 1 個（已有 3） | set:75810', s0 + ' ' + (await state(q)).hash);
    const sEdit = await editRow();
    ok('J … 填單價、新舊與備註 opens the 75810 row itself', sEdit === '編輯收藏 | 75810 | Upside Down box | 3', sEdit);
    const sAdd = await addUndo();
    ok('J … 再加 1 個 raises that row to 4 (no second row for 75810-1); 復原 takes it back to 3',
      sAdd.col === 'fig:pln010 x5, fig:pln0010 x7, set:75810 x4, fig:sw585 x2' && sAdd.card === '75810-1 | 再加 1 個（已有 4） | set:75810' && sAdd.toast === '已加入收藏：The Upside Down（共 4 個）' && sAdd.col2 === START && sAdd.card2 === s0, JSON.stringify(sAdd));
    // both spellings are in the collection: each card uses its own row, and both rows are kept
    await q.goBack(); await q.waitForTimeout(700);
    fakeItems = [item('pln0010', 'Pilot', 0.9, { category: 'Planes' })];
    await q.click('[data-act="retake"]'); await scanBy(q, () => pick(q)); await q.waitForTimeout(300);
    const e0 = await card(), eEdit = await editRow(), eAdd = await addUndo();
    ok('J an exact row wins over another spelling: with rows pln010 x5 and pln0010 x7, the card of pln0010 says 已有 7, edits and raises the pln0010 row; the pln010 row is kept as it is',
      e0 === 'pln0010 | 再加 1 個（已有 7） | fig:pln0010' && eEdit === '編輯收藏 | pln0010 | Pilot | 7' && eAdd.col === 'fig:pln010 x5, fig:pln0010 x8, set:75810 x3, fig:sw585 x2' && eAdd.card === 'pln0010 | 再加 1 個（已有 8） | fig:pln0010' && eAdd.col2 === START, e0 + ' :: ' + eEdit + ' :: ' + JSON.stringify(eAdd));
    fakeItems = [item('pln010', 'Pilot, short number', 0.9, { category: 'Planes' })];
    await q.click('[data-act="retake"]'); await scanBy(q, () => pick(q)); await q.waitForTimeout(300);
    const g0 = await card(), gAdd = await addUndo();
    ok('J … and the card of pln010 uses the pln010 row (x5 -> 6 -> 5)', g0 === 'pln010 | 再加 1 個（已有 5） | fig:pln010' && gAdd.col === 'fig:pln010 x6, fig:pln0010 x7, set:75810 x3, fig:sw585 x2' && gAdd.col2 === START, g0 + ' :: ' + JSON.stringify(gAdd));
  });

  // --- P. the little table: the two long labels (Rebrickable 名稱, Rebrickable 編號) get a line of their own, so the column of labels stays as narrow as without them
  await part('long rows of the table', async () => {
    useCat(); apiDelay = 50; cat.meta = { figs: 3, files: 1, sets: 2, source: 'Rebrickable', updated: '2026-12-24' };
    cat.files['set/n-303.json'] = { sets: { '75810-1': { name: 'The Upside Down', year: 2019, theme: 'Stranger Things', np: 2287, nfigs: 1, figs: [['st003', 'Will Byers', 1, '']] } } };
    cat.files['set/a-col.json'] = { sets: { 'col04-10': { bl: 'col04-10', rb: '8804-10', name: 'Hazmat Guy', year: 2011, theme: 'Collectible Minifigures', np: 6, nfigs: 1, figs: [['col058', 'Hazmat Guy', 1, '']] } } };
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage(); await openScan(q);
    // every row of the table: label, classes of dt/dd, and where both sit inside the table (left edge and width, to a tenth of a pixel); the gap between a long label and its value
    const table = () => q.evaluate(() => { const dl = document.querySelector('#results .detail .dkv'); if (!dl) return { w: 0, rows: [] }; const b = dl.getBoundingClientRect(), r = e => e.getBoundingClientRect(), t = v => Math.round(v * 10) / 10;
      return { w: t(b.width), rows: Array.from(dl.querySelectorAll('dt')).map(dt => { const dd = dt.nextElementSibling; return { k: dt.textContent, cls: (dt.className || '-') + '/' + (dd.className || '-'), dt: [t(r(dt).left - b.left), t(r(dt).width)], dd: [t(r(dd).left - b.left), t(r(dd).width)], ddUnder: t(r(dd).top - r(dt).bottom), sameLine: r(dd).top < r(dt).bottom && r(dd).bottom > r(dt).top }; }) }; });
    const scan = async it => { fakeItems = [it]; if (await q.locator('[data-act="retake"]').count()) await q.click('[data-act="retake"]'); await scanBy(q, () => pick(q)); await details(q); await q.waitForTimeout(250); return table(); };
    const short = t => t.rows.filter(r => !/^Rebrickable/.test(r.k)), long = t => t.rows.filter(r => /^Rebrickable/.test(r.k));
    // a long row: both halves carry the class, start at the left edge of the table and are as wide as the table; the value sits under its label
    const full = (t, r) => r.cls === 'long/long' && r.dt[0] === 0 && r.dd[0] === 0 && Math.abs(r.dt[1] - t.w) <= 0.5 && Math.abs(r.dd[1] - t.w) <= 0.5 && !r.sameLine && r.ddUnder >= -0.5 && r.ddUnder <= 2;
    // the other rows: label on the left, value beside it, exactly where they are in a table that has no long row
    const cols = t => short(t).map(r => r.k + ':' + r.cls + ':' + r.dt.join('+') + ':' + r.dd.join('+') + (r.sameLine ? '' : ' (not side by side)')).join(' ');
    const tell = t => t.w + ' wide; ' + t.rows.map(r => r.k + ' [' + r.cls + '] ' + r.dt.join('+') + ' | ' + r.dd.join('+')).join(' ; ');
    const figPlain = await scan(will), kvPlain = await kv(q);
    const figLong = await scan(item('st005', 'Mike Wheeler', 0.9, { category: 'Stranger Things' })), kvLong = await kv(q);
    ok('J table of a figure: the row Rebrickable 名稱 has class long on dt and dd and both span the full width of the table, the name under its label',
      kvLong === '年份=2019|主題=Stranger Things|套組=13 個|編號=st005|Rebrickable 名稱=Mike Wheeler, Dark Blue Jacket' && long(figLong).length === 1 && long(figLong)[0].k === 'Rebrickable 名稱' && full(figLong, long(figLong)[0]) && figLong.w > 200, tell(figLong));
    ok('J table of a figure: the other rows (年份, 主題, 套組, 編號) keep their label column exactly as narrow as in a table without that row',
      kvPlain === WILL_KV && long(figPlain).length === 0 && short(figPlain).length === 4 && short(figLong).length === 4 && cols(figLong) === cols(figPlain) && short(figLong).every(r => r.cls === '-/-' && r.dt[0] === 0 && r.dt[1] < 60 && r.dd[0] < 80) && figLong.w === figPlain.w, cols(figLong) + ' vs ' + cols(figPlain));
    // a set: one whose BrickLink number differs from Rebrickable's, recognised under a name that differs from the catalogue's (both long rows), and a plain one
    const setPlain = await scan(item('75810-1', 'The Upside Down', 0.9, { type: 'set', category: 'Stranger Things', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=75810-1' }] })), kvSetPlain = await kv(q);
    const setLong = await scan(item('col04-10', 'Hazmat Guy, Series 4', 0.9, { type: 'set', category: 'Collectible Minifigures', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=col04-10' }] })), kvSetLong = await kv(q);
    ok('J table of a set: the rows Rebrickable 編號 and Rebrickable 名稱 have class long on dt and dd and span the full width of the table',
      kvSetLong === '年份=2011|主題=Collectible Minifigures|零件數=6|人偶=1 款|編號=col04-10|Rebrickable 編號=8804-10|Rebrickable 名稱=Hazmat Guy' && long(setLong).map(r => r.k).join() === 'Rebrickable 編號,Rebrickable 名稱' && long(setLong).every(r => full(setLong, r)), kvSetLong + ' :: ' + tell(setLong));
    ok('J table of a set: the other rows (年份, 主題, 零件數, 人偶, 編號) keep their label column exactly as narrow as in a table without those rows',
      kvSetPlain === '年份=2019|主題=Stranger Things|零件數=2,287|人偶=1 款|編號=75810-1' && long(setPlain).length === 0 && short(setPlain).length === 5 && short(setLong).length === 5 && cols(setLong) === cols(setPlain) &&
      short(setLong).every(r => r.cls === '-/-' && r.dt[0] === 0 && r.dt[1] < 60 && r.dd[0] < 80) && setLong.w === setPlain.w, cols(setLong) + ' vs ' + cols(setPlain));
  });

  // --- Q. the toast (已加入收藏 … 復原): a dark pill on the light page, a light pill on the dark page, readable either way
  await part('the toast in the dark and the light colour scheme', async () => {
    // contrast ratio of two colours as the browser reports them (WCAG relative luminance)
    const lum = c => { const m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(c); if (!m || (m[4] !== undefined && Number(m[4]) !== 1)) return NaN; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(+m[1]) + 0.7152 * f(+m[2]) + 0.0722 * f(+m[3]); };
    const ratio = (a, b) => { const p = lum(a), q = lum(b); return Math.round((Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05) * 100) / 100; };
    const look = async scheme => {
      reset(); fakeItems = [will, dustin];
      const x = await mkJ({ hasTouch: true, colorScheme: scheme }); const q = await x.newPage();
      await openScan(q); await scanBy(q, () => pick(q));
      await q.click('.match [data-act="add"]'); await q.waitForSelector('#toast.on', { timeout: 4000 }).catch(() => {}); await q.waitForTimeout(150);
      const s = await q.evaluate(() => { const t = document.querySelector('#toast'), b = document.querySelector('#toastAct'), m = document.querySelector('#toastMsg'), cs = e => getComputedStyle(e);
        return { dark: matchMedia('(prefers-color-scheme: dark)').matches, on: t.classList.contains('on') && t.getClientRects().length > 0, msg: m.textContent, bg: cs(t).backgroundColor, ink: cs(t).color, msgInk: cs(m).color, msgBg: cs(m).backgroundColor,
          btn: b.hidden ? 'hidden' : b.textContent, btnInk: cs(b).color, btnBg: cs(b).backgroundColor, btnH: b.getBoundingClientRect().height, card: cs(document.querySelector('#results .match')).backgroundColor, page: cs(document.body).backgroundColor }; });
      await x.close();
      return Object.assign(s, { text: ratio(s.msgInk, s.bg), undo: ratio(s.btnInk, s.bg), onCard: ratio(s.bg, s.card), light: lum(s.bg) });
    };
    const CLEAR = 'rgba(0, 0, 0, 0)';
    const d = await look('dark');
    ok('J dark colour scheme: the toast is a light pill with dark text (#eef0f3 / #16181d), the text at a contrast of at least 7:1, and it stands out from the dark card behind it',
      d.dark === true && d.on && d.msg === '已加入收藏：Will Byers' && d.bg === 'rgb(238, 240, 243)' && d.ink === 'rgb(22, 24, 29)' && d.msgInk === 'rgb(22, 24, 29)' && d.msgBg === CLEAR && d.light > 0.7 && d.text >= 7 && d.onCard >= 3, JSON.stringify(d));
    ok('J dark colour scheme: the 復原 button on the toast is dark blue (#1d3fd0) at a contrast of at least 4.5:1, and 44 px high', d.btn === '復原' && d.btnInk === 'rgb(29, 63, 208)' && d.btnBg === CLEAR && d.undo >= 4.5 && d.btnH >= 43.5, d.btn + ' ' + d.btnInk + ' on ' + d.bg + ' = ' + d.undo + ':1, ' + d.btnH + ' px');
    const l = await look('light');
    ok('J light colour scheme: the toast is unchanged, a dark pill (#1c1f26) with white text and a yellow 復原 (#ffd84d), both at 7:1 or better',
      l.dark === false && l.on && l.msg === '已加入收藏：Will Byers' && l.bg === 'rgb(28, 31, 38)' && l.ink === 'rgb(255, 255, 255)' && l.msgInk === 'rgb(255, 255, 255)' && l.btn === '復原' && l.btnInk === 'rgb(255, 216, 77)' && l.msgBg === CLEAR && l.btnBg === CLEAR && l.text >= 7 && l.undo >= 7 && l.btnH >= 43.5, JSON.stringify(l));
  });

  // --- R. the keyboard inside the moment in which taps are ignored. After a scan of a tall photo the page scrolls to the result by itself and ignores taps for 350 ms
  //        (a finger may land on what has just moved under it). A key press is not a finger: arrow keys on the type row, Enter and Space on a button must work in that moment
  await part('keyboard while taps are ignored', async () => {
    useCat(); apiDelay = 50; fakeItems = [will, dustin];
    const x = await mkJ({ hasTouch: true }); const q = await x.newPage(); await openScan(q);
    const tall = Buffer.from(await q.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 1200; const g = c.getContext('2d'); g.fillStyle = '#39c'; g.fillRect(0, 0, 300, 1200); g.fillStyle = '#fc0'; g.fillRect(100, 300, 100, 500); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
    // every key press and click the page gets, with how much of the moment was left (ms; 0 or less = it was over), and whether the page let the click through
    await q.evaluate(() => { window.__ev = [];
      const left = () => Math.round(Math.max(tapGuard, lateGuard) - performance.now());
      ['keydown', 'keyup'].forEach(n => window.addEventListener(n, e => window.__ev.push({ ev: n, key: e.key, left: left(), t: performance.now() }), true));
      window.addEventListener('click', e => { const el = e.target.closest ? e.target.closest('[data-act], input, a') : null, rec = { ev: 'click', on: el ? (el.dataset.act || el.value || el.tagName) : e.target.tagName, detail: e.detail, left: left(), t: performance.now(), let: null };
        window.__ev.push(rec); setTimeout(() => { rec.let = !e.defaultPrevented; }, 0); }, true); });
    const events = () => q.evaluate(() => new Promise(res => setTimeout(() => res(window.__ev.slice()), 30)));      // a moment later: whether a click was let through is noted after all its listeners have run
    const clicksOf = ev => ev.filter(e => e.ev === 'click').map(c => c.on + ' detail ' + c.detail + (c.let ? '' : ' (swallowed)')).join(' ; ');
    // how many Will Byers the collection holds (one row at most), as "rows/quantity"
    const col = () => q.evaluate(() => { const rows = JSON.parse(localStorage.getItem('mfs.collection')) || [], r = rows.filter(x => x.key === 'fig:st003')[0]; return { rows: rows.length, qty: r ? r.qty : 0 }; });
    const mode = () => q.evaluate(() => ({ checked: (document.querySelector('input[name="mode"]:checked') || {}).value, focus: document.activeElement && document.activeElement.name === 'mode' ? document.activeElement.value : (document.activeElement || {}).tagName, stored: (JSON.parse(localStorage.getItem('mfs.settings') || '{}')).mode || 'not stored' }));
    // scan the tall photo and return as soon as the result is on screen and the page has begun to ignore taps
    const scanTall = async () => {
      if (await q.locator('[data-act="retake"]').count()) { await q.click('[data-act="retake"]'); await q.waitForTimeout(450); }
      await q.evaluate(() => { window.__ev = []; window.scrollTo(0, 0); });
      await q.setInputFiles('#file', { name: 'tall.png', mimeType: 'image/png', buffer: tall });
      await q.waitForFunction(() => !!document.querySelector('#results .match') && tapGuard > performance.now(), null, { timeout: 8000, polling: 'raf' }).catch(() => {});
    };
    // 1. ArrowRight on the focused type radio (自動 -> 人偶)
    let arrow = null; const tries = [];
    for (let n = 0; n < 5 && !arrow; n++) {
      if (await q.locator('[data-act="retake"]').count()) { await q.click('[data-act="retake"]'); await q.waitForTimeout(300); }
      await q.locator('.chip:has(input[value="auto"])').click(); await q.waitForTimeout(500);       // no photo on screen: nothing is scanned again
      await q.locator('input[name="mode"][value="auto"]').focus();
      await scanTall();
      const n1 = reqs.length;
      await q.keyboard.press('ArrowRight');
      const ev = await events(), m0 = await mode(), y = await q.evaluate(() => Math.round(scrollY)), kd = ev.filter(e => e.ev === 'keydown')[0];
      tries.push(kd ? kd.left : 'no key');
      await q.waitForTimeout(1100); await idle(q); await q.waitForSelector('#results .match', { timeout: 6000 }).catch(() => {});
      if (kd && kd.left > 0) arrow = { left: kd.left, y, clicks: clicksOf(ev), atOnce: m0, later: await mode(), sent: reqs.length - n1, url: last().url.split('.com')[1] };
    }
    ok('J keyboard: ArrowRight on the focused type radio right after a scan of a tall photo (the page has just scrolled to the result and is ignoring taps) changes the type from 自動 to 人偶 at once',
      !!arrow && arrow.y > 0 && arrow.left > 0 && arrow.clicks === 'fig detail 0' && arrow.atOnce.checked === 'fig' && arrow.atOnce.focus === 'fig', arrow ? JSON.stringify(arrow) : 'the key never came inside the moment (ms left at each try: ' + tries.join() + ')');
    ok('J keyboard: … and the change is not undone: 人偶 stays selected and stored, and the photo is scanned once more, as a figure', !!arrow && arrow.later.checked === 'fig' && arrow.later.stored === 'fig' && arrow.sent === 1 && arrow.url === '/predict/figs/', arrow ? JSON.stringify({ later: arrow.later, sent: arrow.sent, url: arrow.url }) : '');
    // 2. Enter, then Space, on the focused 加入收藏 of the result
    const key = async (name, up) => {
      let res = null; const lefts = [];
      for (let n = 0; n < 5 && !res; n++) {
        await noToast(q); await scanTall();
        const c0 = await col();
        await q.evaluate(() => document.querySelector('#results .match [data-act="add"]').focus({ preventScroll: true }));
        await q.keyboard.press(name);
        const ev = await events(), k = ev.filter(e => e.ev === (up ? 'keyup' : 'keydown'))[0];      // Enter acts when the key goes down, Space when it comes up
        lefts.push(k ? k.left : 'no key');
        await q.waitForTimeout(250);
        if (k && k.left > 0) res = { left: k.left, y: await q.evaluate(() => Math.round(scrollY)), clicks: clicksOf(ev), before: c0, after: await col(), label: await q.evaluate(() => (document.querySelector('#results .match [data-act="add"]') || {}).textContent), focus: await focusOf(q) };
      }
      return res || { err: 'the key never came inside the moment (ms left at each try: ' + lefts.join() + ')' };
    };
    const enter = await key('Enter', false);
    const added = d => !d.err && d.y > 0 && d.left > 0 && d.clicks === 'add detail 0' && d.after.qty === d.before.qty + 1 && d.after.rows === 1 && d.label === '再加 1 個（已有 ' + d.after.qty + '）' && d.focus === 'BUTTON[add:0]';
    ok('J keyboard: Enter on the focused 加入收藏 inside that moment adds the item', added(enter), JSON.stringify(enter));
    const space = await key('Space', true);
    ok('J keyboard: Space on it inside that moment adds one more', added(space) && space.after.qty >= 2, JSON.stringify(space));
    // 3. a real click with the mouse in that moment is still ignored, also when a key was pressed just before it
    const pointer = async touch => { let mouse = null; const mTries = [];
    for (let n = 0; n < 5 && !mouse; n++) {
      await noToast(q); await scanTall();
      const c0 = await col(), pt = await q.evaluate(() => { const b = document.querySelector('#results .match [data-act="add"]').getBoundingClientRect(); return { x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2), seen: b.top >= 0 && b.bottom <= innerHeight, label: document.querySelector('#results .match [data-act="add"]').textContent }; });
      await q.keyboard.press('Shift'); if (touch) await q.touchscreen.tap(pt.x, pt.y); else await q.mouse.click(pt.x, pt.y);
      const ev = await events(), ck = ev.filter(e => e.ev === 'click')[0], ks = ev.filter(e => e.ev !== 'click'), sinceKey = ck && ks.length ? Math.round(ck.t - ks[ks.length - 1].t) : -1;
      mTries.push((ck ? ck.left : 'no click') + '/' + sinceKey);
      await q.waitForTimeout(250);
      if (ck && ck.left > 0 && sinceKey >= 0 && sinceKey < 100) mouse = { left: ck.left, sinceKey, seen: pt.seen, clicks: clicksOf(ev), before: c0, after: await col(), labelBefore: pt.label, label: await q.evaluate(() => (document.querySelector('#results .match [data-act="add"]') || {}).textContent) };
    }
      return mouse || { err: 'the click never came inside the moment and within 100 ms of the key (ms left / ms since the key: ' + mTries.join() + ')' }; };
    const refused = d => !d.err && d.seen && d.clicks === 'add detail 1 (swallowed)' && d.after.qty === d.before.qty && d.after.rows === d.before.rows && d.label === d.labelBefore && /^(加入收藏|再加 1 個（已有 \d+）)$/.test(d.label);
    const mouse = await pointer(false);
    ok('J a real mouse click on 加入收藏 in that same moment is still ignored, even within 100 ms of a key press (Shift)', refused(mouse), JSON.stringify(mouse));
    const finger = await pointer(true);
    ok('J a real tap with a finger on 加入收藏 in that same moment is still ignored, even within 100 ms of a key press (Shift)', refused(finger), JSON.stringify(finger));
    // 4. a click made by script (no key pressed) is still ignored
    let synth = null; const sTries = [];
    for (let n = 0; n < 5 && !synth; n++) {
      await noToast(q); await scanTall();
      const c0 = await col();
      await q.evaluate(() => document.querySelector('#results .match [data-act="add"]').click());
      const ev = await events(), ck = ev.filter(e => e.ev === 'click')[0];
      sTries.push(ck ? ck.left : 'no click');
      await q.waitForTimeout(250);
      if (ck && ck.left > 0) synth = { left: ck.left, keys: ev.filter(e => e.ev !== 'click').length, clicks: clicksOf(ev), before: c0, after: await col() };
    }
    ok('J a click made by script (el.click(), no key pressed) on 加入收藏 in that moment is still ignored', !!synth && synth.keys === 0 && synth.clicks === 'add detail 0 (swallowed)' && synth.after.qty === synth.before.qty && synth.after.rows === synth.before.rows, synth ? JSON.stringify(synth) : 'the click never came inside the moment (ms left: ' + sTries.join() + ')');
    await x.close();
    // 5. the other moment: details that arrive late push the rest of the card down, and taps inside them are ignored for 350 ms. Enter on a focused counter must still count
    reset(); useCat(); cat.delay = 3200; apiDelay = 50; fakeItems = [will, dustin];
    const x2 = await mkJ();
    let late = null; const lTries = [];
    for (let n = 0; n < 4 && !late; n++) {
      const p = await x2.newPage(); await openScan(p);
      if (n) { await p.evaluate(() => localStorage.removeItem('mfs.build')); await p.reload(); }       // a try that came too late has ticked the part
      await p.evaluate(() => { window.__ev = [];
        const left = () => Math.round(lateGuard - performance.now());
        window.addEventListener('keydown', e => window.__ev.push({ ev: 'keydown', key: e.key, left: left() }), true);
        window.addEventListener('click', e => { const el = e.target.closest ? e.target.closest('[data-act]') : null, rec = { ev: 'click', on: el ? el.dataset.act : e.target.tagName, detail: e.detail, left: left(), let: null }; window.__ev.push(rec); setTimeout(() => { rec.let = !e.defaultPrevented; }, 0); }, true); });
      await scanBy(p, () => pick(p));
      const early = await block(p);
      await p.waitForFunction(() => !!document.querySelector('#results .detail .cnt') && lateGuard > performance.now(), null, { timeout: 9000, polling: 'raf' }).catch(() => {});
      await p.evaluate(() => { const c = document.querySelector('#results .detail .cnt'); if (c) c.focus({ preventScroll: true }); });
      await p.keyboard.press('Enter');
      const ev = await p.evaluate(() => new Promise(res => setTimeout(() => res(window.__ev.slice()), 30))), kd = ev.filter(e => e.ev === 'keydown')[0];
      lTries.push(kd ? kd.left : 'no key');
      await p.waitForTimeout(250);
      if (kd && kd.left > 0) late = { early, left: kd.left, clicks: ev.filter(e => e.ev === 'click').map(c => c.on + ' detail ' + c.detail + (c.let ? '' : ' (swallowed)')).join(' ; '), build: await stored(p), cnt: await cnts(p), head: await head(p), focus: await focusOf(p) };
      await p.close();
    }
    ok('J keyboard: Enter on a focused parts counter right as late details arrive (taps inside them are ignored for a moment) counts the part', !!late && late.early === LOADING + '|0' && late.clicks === 'part-have detail 0' && late.build === '{"st003":{"hair1|28":1}}' && late.cnt === '1／1*,0／1,0／1,0／2' && late.head === '零件清單（已有 1／5）' && late.focus === 'BUTTON[part-have:0]',
      late ? JSON.stringify(late) : 'the key never came inside the moment (ms left at each try: ' + lTries.join() + ')');
  });

  // --- 320px layout
  await part('320px', async () => {
    useCat();
    const n = await mkJ({ viewport: { width: 320, height: 568 }, hasTouch: true }); const np2 = await n.newPage();
    const fit = () => np2.evaluate(() => { const d = document.querySelector('#results .detail'), card = document.querySelector('#results .match'); if (!d || !card) return { none: true }; const box = d.getBoundingClientRect(), cb = card.getBoundingClientRect();
      return { over: document.documentElement.scrollWidth - innerWidth, inCard: box.left >= cb.left && box.right <= cb.right && box.width > 200,
        out: Array.from(d.querySelectorAll('*')).filter(e => { const c = e.getBoundingClientRect(); return c.width > 0 && (c.right > box.right + 0.5 || c.left < box.left - 0.5); }).map(e => e.tagName + '.' + e.className).join(),
        small: Array.from(d.querySelectorAll('button')).filter(e => e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5).length, btns: d.querySelectorAll('button').length }; });
    try {
      shard.figs.st003.theme = 'Stranger Things / A Very Long Sub Theme Name That Goes On'; fakeItems = [will, dustin];
      await openScan(np2); await scanBy(np2, () => pick(np2)); await details(np2);
      const lay = await fit();
      ok('J 320px: the details fit the card with a long theme: no sideways scroll, nothing sticks out, buttons 44px', lay.over <= 0 && lay.inCard && lay.out === '' && lay.small === 0 && lay.btns === 7 && await kv(np2) === '年份=2019|主題=Stranger Things / A Very Long Sub Theme Name That Goes On|套組=1 個|編號=st003', JSON.stringify(lay) + ' ' + await kv(np2));
      await np2.screenshot({ path: path.join(OUT, 'j4-detail-320.png'), fullPage: true });
    } finally { shard.figs.st003.theme = 'Stranger Things'; }
    cat.mode = 'fail'; fakeItems = [item('st260', 'Other File', 0.9), dustin]; await np2.click('[data-act="retake"]'); await scanBy(np2, () => pick(np2)); await np2.waitForSelector('#results .detail [data-act="info-retry"]').catch(() => {});
    const lay2 = await fit();
    ok('J 320px: the 讀不到… line and its 再試一次 fit too', lay2.over <= 0 && lay2.inCard && lay2.out === '' && lay2.small === 0 && lay2.btns === 1, JSON.stringify(lay2));
    // 「・內含 N 個」 at the end of a set row: sixteen rows whose names grow by one letter each, so that the end of the first line falls on every part of it in turn. It must go to the next line whole
    const wrapSets = []; for (let i = 0; i < 16; i++) wrapSets.push(['758' + (20 + i) + '-1', 'N' + 'x'.repeat(i + 2), 2019, 2]);
    useCat(); cat.files['fig/st-1.json'] = { colors: {}, parts: {}, figs: { st260: { rb: 'fig-000260', name: 'Other File, with a much longer Rebrickable name that has to wrap at this width', year: 2020, theme: 'Stranger Things', nsets: 16, parts: [], sets: wrapSets } } };
    fakeItems = [item('st260', 'Other File', 0.9)]; await np2.click('[data-act="retake"]'); await scanBy(np2, () => pick(np2)); await details(np2);
    const longRow = await np2.evaluate(() => { const dl = document.querySelector('#results .detail .dkv'), dt = dl && dl.querySelector('dt.long'), dd = dl && dl.querySelector('dd.long'); if (!dt || !dd) return { none: true };
      const b = dl.getBoundingClientRect(), t = dt.getBoundingClientRect(), d = dd.getBoundingClientRect(), first = dl.querySelector('dd').getBoundingClientRect();
      return { label: dt.textContent, full: Math.abs(t.left - b.left) < 0.5 && Math.abs(d.left - b.left) < 0.5 && Math.abs(d.width - b.width) < 0.5, lines: Math.round(d.height / 21), under: d.top >= t.bottom - 0.5, firstValueAt: Math.round(first.left - b.left) }; });
    const layL = await fit();
    ok('J 320px: the row Rebrickable 名稱 takes the full width of the table, its long value wraps under the label inside the card, and the short rows keep their narrow label column',
      !longRow.none && longRow.label === 'Rebrickable 名稱' && longRow.full && longRow.under && longRow.lines >= 2 && longRow.firstValueAt === 42 && layL.over <= 0 && layL.inCard && layL.out === '', JSON.stringify(longRow) + ' ' + JSON.stringify(layL));
    if (await np2.locator('[data-act="sets-more"]').count()) { await np2.click('[data-act="sets-more"]'); await np2.waitForTimeout(450); }
    // for every row: on how many lines the row is, and on how many of them 「・內含 2 個」 has a piece (measured on the text itself, whatever it is wrapped in)
    const wraps = await np2.evaluate(() => Array.from(document.querySelectorAll('#results .detail .slist li a')).map(a => {
      const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), lines = Math.round((a.getBoundingClientRect().height - 22) / 21); let node;
      while ((node = w.nextNode())) { const i = node.textContent.indexOf('・內含'); if (i < 0) continue;
        const rg = document.createRange(); rg.setStart(node, i); rg.setEnd(node, node.textContent.indexOf('個', i) + 1);
        return lines + ':' + new Set(Array.from(rg.getClientRects()).map(c => Math.round(c.top))).size + ':' + rg.toString(); }
      return lines + ':0:' + a.textContent; }));
    const lay3 = await fit();
    ok('J 320px: 「・內含 2 個」 at the end of a set row is never split over two lines, whatever the length of the name before it (16 rows, most of them two lines long), and nothing sticks out of the card',
      wraps.length === 16 && wraps.every(v => /^[12]:1:・內含 2 個$/.test(v)) && wraps.filter(v => /^2:/.test(v)).length >= 6 && wraps.filter(v => /^1:/.test(v)).length >= 1 && lay3.over <= 0 && lay3.inCard && lay3.out === '', wraps.join(' ') + ' ' + JSON.stringify(lay3));
  });

  // --- 320px: the warning about a close second place. Text and button share a line: the text has to wrap beside the button whatever the number is
  await part('320px: close second', async () => {
    useCat(); apiDelay = 50;
    const n = await mkJ({ viewport: { width: 320, height: 568 }, hasTouch: true }); const q = await n.newPage(); await openScan(q);
    const noteFit = async id2 => {
      fakeItems = [item('st003', 'Will Byers', 0.82, { category: 'Stranger Things' }), item(id2, 'Second One', 0.78, { type: /-\d+$/.test(id2) ? 'set' : 'fig' })];
      if (await q.locator('[data-act="retake"]').count()) await q.click('[data-act="retake"]');
      await scanBy(q, () => pick(q)); await details(q); await q.waitForTimeout(300);
      return q.evaluate(() => { const card = document.querySelector('#results .match'), nt = card && card.querySelector('.close-note'); if (!nt) return { none: true };
        const sp = nt.querySelector('span'), b = nt.querySelector('button'), r = e => e.getBoundingClientRect(), rg = document.createRange(); rg.selectNodeContents(sp);
        const right = Math.max.apply(null, Array.from(rg.getClientRects()).map(c => c.right));
        return { over: document.documentElement.scrollWidth - innerWidth, text: sp.textContent, textEnds: Math.round(right), btnStarts: Math.round(r(b).left), btnH: r(b).height, btn: b.textContent, clear: right <= r(b).left + 0.5, inCard: r(nt).left >= r(card).left && r(b).right <= r(card).right && right <= r(card).right }; }); };
    const fits = d => !d.none && d.over <= 0 && d.clear && d.inCard && d.btnH >= 43.5 && d.btn === '對照圖片';
    const a = await noteFit('st004');
    ok('J 320px: the warning about a close second fits the card: the text wraps beside the 對照圖片 button (44 px), no sideways scroll', fits(a) && a.text === '第二名的分數很接近（st004），常見於同一個角色的不同版本。', JSON.stringify(a));
    const b = await noteFit('washingtonmonument-1');
    ok('J 320px: … also with the longest number the catalogue has (washingtonmonument-1); a set next to a figure is not called another version of the same character', fits(b) && b.text === '第二名的分數很接近（washingtonmonument-1），兩款可能長得很像。', JSON.stringify(b));
    const c = await noteFit('averyveryverylongnumberwithoutanybreak01');
    ok('J 320px: … and with a number of 40 characters that has no place to break (what the recognition service sends is not ours to choose): it wraps like such a number does everywhere else on the card, it does not run under the button or make the page scroll sideways', fits(c), JSON.stringify(c));
  });

  // --- the page and the build script agree on which file a number lives in
  await part('file names', async () => {
    const ids = ['st003', 'sw0002', 'sw0002a', 'sw0250', 'sw1234b', 'col001', 'cty0999', 'cty1000', 'njo', 'a1b2', '123abc', 'tlm001', 'verylongprefixname12', 'hp1234567', 'x000', '_odd', 'sw0249', 'idea001', 'dp1'];
    const pyOut = execFileSync('python3', ['-I', '-B', '-c', 'import sys, importlib.util as u\nsp = u.spec_from_file_location("b", sys.argv[1]); m = u.module_from_spec(sp); sp.loader.exec_module(m)\nprint(",".join(m.shard_of(i) for i in sys.argv[2].split(",")))', process.env.BUILD_SCRIPT || path.join(REPO, 'tools', 'build_catalog.py'), ids.join(',')]).toString().trim();
    const sx = await mkJ(); const sp2 = await sx.newPage(); await openScan(sp2);
    const jsOut = await sp2.evaluate(list => list.map(i => figShard(i)).join(','), ids);
    ok('J page and build script place every number in the same file', jsOut === pyOut && /^st-0,sw-0,sw-0,sw-1,sw-4,col-0,cty-3,cty-4,njo-0,a-0,_-0,/.test(jsOut), jsOut + ' vs ' + pyOut);
  });
  reset();
  }
