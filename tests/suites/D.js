  /* ---------- D. the details shown directly on the result card (no window), with the set catalogue present ---------- */
  {
  reset();
  const META = { figs: 3, files: 1, sets: 3, set_files: 2, source: 'Rebrickable', updated: '2026-12-26' };
  const META_NOSETS = { figs: 3, files: 1, source: 'Rebrickable', updated: '2026-12-26' };
  const RB = 'https://cdn.rebrickable.com/media/';
  const BLSET = 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=';
  const ORIGIN = new URL(URL0).origin;
  const will = item('st003', 'Will Byers', 0.87, { category: 'Stranger Things' });
  const figItem = (id, name, extra) => item(id, name, 0.9, Object.assign({ category: 'Stranger Things' }, extra || {}));
  const setItem = (id, name, extra) => item(id, name, 0.9, Object.assign({ type: 'set', category: 'Stranger Things', img_url: 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/set/' + id + '/0.webp', external_sites: [{ name: 'bricklink', url: BLSET + id }] }, extra || {}));
  const sets11 = () => [['75810-1', 'The Upside Down', 2019, 1], ['BOOK-2', 'Activity Book', 2019, 1, 0], ['76002-1', 'Third', 2012, 1], ['76003-1', 'Fourth', 2013, 1], ['76004-1', 'Fifth', 2014, 1], ['76005-1', 'Sixth', 2015, 1],
    ['76006-1', 'Seventh', 2016, 1], ['76007-1', 'Eighth', 2017, 1], ['SW911-1', 'Ninth', 2020, 2], ['GEAR-9', 'Tenth gear', 2021, 1, 0], ['76010-1', 'Eleventh', 2022, 1]];
  // one figure file: st003 (parts with and without pictures, three sets), st004 (11 sets of 14, another name), st005 (exactly 8 sets), st006 (2 sets of 5), st007 (nothing), st008 (9 sets)
  const figSt = () => ({
    colors: { '0': 'Black', '4': 'Red', '86': 'Light Flesh' },
    parts: { '88646': 'Hair Bowl Cut', '3626cpr1': 'Head, Will', '970c00': 'Legs' },
    figs: {
      st003: { rb: 'fig-006407', name: 'Will Byers', img: 'sets/fig-006407/60531.jpg', year: 2019, theme: 'Stranger Things', nsets: 3,
        parts: [['88646', '0', 1, 'parts/elements/88646.jpg'], ['3626cpr1', '86', 1, ''], ['970c00', '4', 3, 'parts/ldraw/4/970c00.png'], ['nolabel', '999', 1, 'parts/../secret.png']],
        sets: [['75810-1', 'The Upside Down', 2019, 1], ['BOOK-1', 'A Book', 2020, 2, 0], ['K8672-1', 'Kit', 2021, 1]] },
      st004: { rb: 'fig-000004', name: 'Mike Wheeler, Blue Jacket', year: 2019, theme: 'Stranger Things', nsets: 14, parts: [['88646', '0', 1, '']], sets: sets11() },
      st005: { rb: 'fig-000005', name: 'Eight Sets', year: 2018, theme: 'Stranger Things', nsets: 8, parts: [['88646', '0', 1, '']], sets: sets11().slice(0, 8) },
      st006: { rb: 'fig-000006', name: 'Two Of Five', year: 2018, theme: 'Stranger Things', nsets: 5, parts: [['88646', '0', 1, '']], sets: sets11().slice(0, 2) },
      st007: { rb: '', name: 'Plain Figure', year: 0, theme: '', nsets: 0, parts: [], sets: [] },
      st008: { rb: 'fig-000008', name: 'Nine Sets', year: 2018, theme: 'Stranger Things', nsets: 9, parts: [['88646', '0', 1, '']], sets: sets11().slice(0, 9) } } });
  const figHp = () => ({ colors: { '1': 'Blue' }, parts: { 'wand': 'Wand' }, figs: { hp010: { rb: 'fig-000010', name: 'Harry', year: 2001, theme: 'Harry Potter', nsets: 1, parts: [['wand', '1', 2, '']], sets: [['4708-1', 'Hogwarts Express', 2001, 1]] } } });
  const setN303 = () => ({ sets: {
    '75810-1': { name: 'The Upside Down', year: 2019, theme: 'Stranger Things', np: 2287, img: 'sets/75810-1/12345.jpg', nfigs: 8,
      figs: [['st003', 'Will Byers', 1, 'sets/fig-006407/60531.jpg'], ['st004', 'Mike Wheeler, Blue Jacket', 2, ''], ['', 'Demogorgon (no number)', 1, 'sets/fig-009999/1.jpg']] },
    '75811-1': { name: 'Empty Box', year: 2020, theme: 'Stranger Things', np: 12, figs: [] } } });
  // a set BrickLink files under a number of its own: the record says so ("bl") and carries Rebrickable's number ("rb"), as every such record in the real files does
  const hazmat = extra => Object.assign({ name: 'Hazmat Guy, Series 4', year: 2011, theme: 'Collectible Minifigures', np: 7, bl: 'col04-10', rb: '8804-10', figs: [['col058', 'Hazmat Guy', 1, 'sets/fig-000058/1.jpg']] }, extra || {});
  const FILES = () => ({ 'fig/st-0.json': figSt(), 'fig/hp-0.json': figHp(), 'set/n-303.json': setN303(),
    'set/a-col.json': { sets: { 'col04-10': hazmat(), 'col04-11': hazmat({ name: 'No Rebrickable Number', bl: 'col04-11', rb: undefined }) } }, 'set/n-35.json': { sets: { '8804-10': hazmat() } } });
  const useCat = (files, meta) => { cat.mode = 'on'; cat.delay = 0; cat.metaDelay = 0; cat.meta = meta || META; cat.files = files || FILES(); cat.hits = []; };
  const hostName = u => { try { return new URL(u).hostname; } catch (e) { return ''; } };
  const dataHits = () => cat.hits.filter(h => !/^IMG /.test(h) && h !== 'meta.json');

  const allReq = [];      // every request of every page of this suite, for the checks at the end
  // a page that has read data/meta.json (or been told there is none) before the first scan, as it has in real use
  const load = async (page, again) => { const m = page.waitForResponse(r => /\/data\/meta\.json$/.test(r.url()), { timeout: 30000 }); if (again) await page.reload(); else await openScan(page); await m; await page.waitForTimeout(80); };
  const opened = [];      // contexts of the part that is running; section() closes them
  const open = async (opts, noLoad) => { const ctx = await mk(Object.assign({ hasTouch: true }, opts || {})); opened.push(ctx); const page = await ctx.newPage(); watch(page);
    page.on('request', r => allReq.push({ url: r.url(), type: r.resourceType(), referer: r.headers()['referer'] || '' }));
    if (!noLoad) await load(page); return { ctx, page }; };
  // a page that reads the real files under data/ (only the recognition service, the price service and the pictures are faked); "real" lists the files it asked for
  const openReal = async opts => { const { ctx, page } = await open(opts, true); const real = [];
    await ctx.route('**/data/**', route => { real.push(new URL(route.request().url()).pathname.split('/data/')[1]); route.continue(); });
    await load(page); return { ctx, page, real, files: () => real.filter(h => h !== 'meta.json') }; };
  // a look-up by number, the way a link inside the page starts one; waits until the card is up under the number "shown" with its details
  const lookUp = async (page, typed, shown, ms) => { await page.evaluate(h => { location.hash = h; }, '#find=' + typed);
    return page.waitForFunction(id => { const t = document.querySelector('#results .match.typed .tag.id'); return !!t && t.textContent === id && !!document.querySelector('#results .match.typed .detail dl'); }, shown, { timeout: ms || 15000 }).then(() => true, () => false); };
  const scan = page => scanBy(page, () => pick(page));
  const twSettled = page => page.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 15000 });
  const focusOf = page => page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return 'body';
    return a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + (a.dataset.i != null ? ':' + a.dataset.i : '') + ']' : '') + (a.tagName === 'A' ? ':' + a.getAttribute('href') : ''); });
  // what the card's details block says, as plain data
  const detail = page => page.evaluate(() => {
    const d = document.querySelector('#results .match .detail');
    if (!d) return null;
    const tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
    const rows = {}, order = [];
    d.querySelectorAll('dl.dkv > dt').forEach(dt => { const c = dt.nextElementSibling.cloneNode(true); c.querySelectorAll('button').forEach(b => b.remove()); rows[dt.textContent] = tx(c); order.push(dt.textContent); });
    const btn = s => { const b = d.querySelector(s); return b ? { on: !b.disabled, t: tx(b), h: Math.round(b.getBoundingClientRect().height) } : null; };
    const c = d.querySelector('[data-act="copy"]');
    return {
      order: order.join('|'), rows,
      msg: tx(d.querySelector('.dmsg')), retry: btn('[data-act="info-retry"]'),
      heads: Array.from(d.querySelectorAll('h1,h2,h3,h4,h5,h6')).map(h => h.tagName + '#' + h.id + ':' + tx(h)),
      parts: Array.from(d.querySelectorAll('.plist > li')).map(li => { const img = li.querySelector('img'), b = li.querySelector('.cnt');
        return { img: img ? img.getAttribute('src') : '', ph: !!li.querySelector('.thumb.ph'), nm: tx(li.querySelector('.nm')), sub: tx(li.querySelector('.sub')), cnt: tx(b), aria: b.getAttribute('aria-label'), done: b.classList.contains('done'), i: b.dataset.i }; }),
      all: btn('[data-act="part-all"]'), none: btn('[data-act="part-none"]'), more: btn('[data-act="sets-more"]'),
      // "row": the link is the whole row (same text, same box); "hid": the text only a screen reader gets, and the size of its box
      sets: Array.from(d.querySelectorAll('.slist > li')).map(li => { const a = li.querySelector('a'), hid = li.querySelector('.sr-only'), box = e => e.getBoundingClientRect(), ar = a ? box(a) : null, lr = box(li);
        return { t: tx(li), h: a ? a.getAttribute('href') : null, tg: a ? a.getAttribute('target') : null, rel: a ? a.getAttribute('rel') : null, sl: !!a && a.classList.contains('sl'), sx: !!a && a.classList.contains('sx'),
          num: tx(li.querySelector('.mono')), hid: hid ? hid.textContent : '', hidBox: hid ? Math.round(box(hid).width) + 'x' + Math.round(box(hid).height) + (a && a.contains(hid) ? '' : ' outside the link') : '',
          row: !!a && li.querySelectorAll('a').length === 1 && tx(a) === tx(li) && Math.abs(ar.width - lr.width) < 1 && Math.abs(ar.height - lr.height) < 1, ah: ar ? Math.round(ar.height) : 0 }; }),
      figs: Array.from(d.querySelectorAll('.flist > li')).map(li => { const a = li.querySelector('a'), img = li.querySelector('img');
        return { link: a ? a.getAttribute('href') : null, tg: a ? a.getAttribute('target') : null, img: img ? img.getAttribute('src') : '', nm: tx(li.querySelector('.nm')), sub: tx(li.querySelector('.sub')), h: Math.round(li.firstElementChild.getBoundingClientRect().height),
          plain: !li.querySelector('a, button, [href], [tabindex], [role], [onclick]') }; }),
      help: Array.from(d.querySelectorAll('p.help')).map(tx),
      copy: c ? { v: c.dataset.v, name: tx(c), h: Math.round(c.getBoundingClientRect().height) } : null,
      src: (a => a ? { h: a.getAttribute('href'), tg: a.getAttribute('target'), rel: a.getAttribute('rel') } : null)(d.querySelector('p.help:last-child a'))
    };
  });
  const card = page => page.evaluate(() => { const m = document.querySelector('#results .match'); if (!m) return null; const a = m.querySelector(':scope > .row > a');
    return { head: document.querySelector('#resHead').textContent, name: m.querySelector('h2').textContent, id: m.querySelector('.tag.id').textContent, link: a ? a.textContent.trim() : '', href: a ? a.getAttribute('href') : '', details: m.querySelectorAll('.detail').length }; });
  // where the things above the details are on the page: they must not move when the details arrive
  const above = page => page.evaluate(() => { const m = document.querySelector('#results .match'), y = e => Math.round((e.getBoundingClientRect().top + window.scrollY) * 2) / 2;
    return Array.from(m.querySelectorAll(':scope > .row > *, .twrow, .market a')).map(e => (e.dataset.act || (e.tagName === 'A' ? e.textContent.trim() : e.className)) + '@' + y(e)).concat('detail@' + y(m.querySelector('.detail'))).join(' '); });
  // the note about the price links comes after the details: it moves down with them, and has to stay right under them as the last thing on the card
  const noteAt = page => page.evaluate(() => { const m = document.querySelector('#results .match'), n = m.querySelector(':scope > .market-note'), d = m.querySelector(':scope > .detail');
    return !n || !d ? 'missing' : (m.lastElementChild === n && n.previousElementSibling === d && m.querySelectorAll('.market-note').length === 1 ? 'last, right after the details' : 'elsewhere') + ', gap ' + Math.round((n.getBoundingClientRect().top - d.getBoundingClientRect().bottom) * 2) / 2; });
  const NOTE_OK = /^last, right after the details, gap (\d+(\.5)?)$/;
  // the children of the card, in order, by class
  const cardKids = page => page.evaluate(() => Array.from(document.querySelector('#results .match').children).map(e => e.className || e.tagName.toLowerCase()).join(' > '));
  // what the hidden status line says once it says "text" (it is filled a moment after the page decides to announce)
  const srSays = async (page, text) => { try { await page.waitForFunction(t => document.querySelector('#sr').textContent === t, text, { timeout: 5000 }); } catch (e) {} return page.evaluate(() => document.querySelector('#sr').textContent); };
  // a file of the site as it is on disk, read without a browser
  const getJson = p => new Promise((res, rej) => { require('http').get(URL0 + p, r => { let t = ''; r.setEncoding('utf8'); r.on('data', x => { t += x; }); r.on('end', () => { try { res(JSON.parse(t)); } catch (e) { rej(new Error('not JSON: ' + p)); } }); }).on('error', rej); });
  // a picture of a given shape, made in the page
  const mkPng = async (page, w, h) => Buffer.from((await page.evaluate(([w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c33'; g.fillRect(w * 0.3, h * 0.3, w * 0.4, h * 0.4); return c.toDataURL('image/png'); }, [w, h])).split(',')[1], 'base64');
  const scanPic = (page, buf) => scanBy(page, () => page.setInputFiles('#file', { name: 'p.png', mimeType: 'image/png', buffer: buf }));
  // where things are on the screen (tops, in px from the top of the viewport)
  const geo = page => page.evaluate(() => { const t = s => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top * 10) / 10 : null; }, st = document.querySelector('#stage').getBoundingClientRect();
    return { y: Math.round(window.scrollY), modes: t('.modes'), head: t('#resHead'), match: t('#results .match'), tab: t('.tabbar'), stageTop: Math.round(st.top), stageBottom: Math.round(st.bottom) }; });
  // every state the results area goes through, as "number on the card|what the details block is"
  const spy = page => page.evaluate(() => { window.__st = []; window.__hs = []; const box = document.querySelector('#results');
    const snap = () => { const m = box.querySelector('.match'); let s = '-';
      if (m) { const d = m.querySelector('.detail'), c = d && d.querySelector('[data-act="copy"]'), p = d && d.querySelector('.plist .nm, .flist .nm');
        s = m.querySelector('.tag.id').textContent + '|' + (!d ? 'nodetail' : d.querySelector('.dmsg') ? 'msg:' + d.textContent.trim().slice(0, 3) : 'full:' + (c ? c.dataset.v : '?') + ':' + (p ? p.textContent : '')); }
      if (window.__st[window.__st.length - 1] !== s) { window.__st.push(s); const dd = box.querySelector('.match .detail'); window.__hs.push(dd ? dd.offsetHeight : 0); } };
    new MutationObserver(snap).observe(box, { childList: true, subtree: true }); });
  const states = page => page.evaluate(() => window.__st.slice());
  const heights = page => page.evaluate(() => window.__hs.slice());
  const toastSays = async (page, re) => { try { await page.waitForFunction(s => { const t = document.querySelector('#toast'); return t.classList.contains('on') && new RegExp(s).test(document.querySelector('#toastMsg').textContent); }, re.source, { timeout: 8000 }); return true; } catch (e) { return false; } };
  const hideToast = page => page.evaluate(() => document.querySelector('#toast').classList.remove('on'));
  const stored = page => page.evaluate(() => localStorage.getItem('mfs.build'));
  // one part of the suite: when the page is so wrong that a step throws, that is one FAIL and the other parts still run
  const ONLY = process.env.D_ONLY ? new RegExp(process.env.D_ONLY) : null;      // D_ONLY=<regex> runs only the parts whose name matches (for working on one part); unset = everything
  const section = async (name, fn) => { let err = '';
    if (ONLY && !ONLY.test(name)) return;
    try { await fn(); } catch (e) { err = String((e && e.message) || e).split('\n')[0].slice(0, 300); }
    ok('D [' + name + '] every step of this part could run', !err, err);
    while (opened.length) { try { await opened.pop().close(); } catch (e) {} } };

  // a page whose data/meta.json never answers. It is opened now and used in the part "catalogue that never answers": by then the attempt made
  // while loading has long timed out, so that part only has to wait for one time-out
  const metaReqs = [];
  const metaPage = !ONLY || ONLY.test('catalogue that never answers') ? (async () => { const ctx = await mk({ hasTouch: true }); const page = await ctx.newPage(); watch(page);
    page.on('request', r => allReq.push({ url: r.url(), type: r.resourceType(), referer: r.headers()['referer'] || '' }));
    await ctx.route('**/data/meta.json', () => { metaReqs.push(Date.now()); });      // never fulfilled
    await openScan(page); return { ctx, page }; })().catch(e => ({ err: String((e && e.message) || e).split('\n')[0].slice(0, 200) })) : null;
  // the same, opened the way a shared link opens the page: with the number in the address. What its results area says is noted from the start, with the time since the page was opened
  const linkReqs = [];
  const linkPage = metaPage ? (async () => { const ctx = await mk({ hasTouch: true }); const page = await ctx.newPage(); watch(page);
    page.on('request', r => allReq.push({ url: r.url(), type: r.resourceType(), referer: r.headers()['referer'] || '' }));
    await ctx.route('**/data/meta.json', () => { linkReqs.push(Date.now()); });      // never fulfilled
    await page.addInitScript(() => { window.__log = []; document.addEventListener('DOMContentLoaded', () => { const box = document.querySelector('#results'); if (!box) return;
      const snap = () => { const s = box.textContent.replace(/\s+/g, ' ').trim().slice(0, 40); if (!window.__log.length || window.__log[window.__log.length - 1].s !== s) window.__log.push({ t: Math.round(performance.now()), s }); };
      snap(); new MutationObserver(snap).observe(box, { childList: true, subtree: true, characterData: true }); }); });
    await page.goto(URL0 + '#find=st003'); return { ctx, page }; })().catch(e => ({ err: String((e && e.message) || e).split('\n')[0].slice(0, 200) })) : null;

  /* ===== D1. a recognised figure: where the block is, its rows, the copy button ===== */
  await section('figure card: rows, copy, parts list', async () => {
  reset(); useCat(); fakeItems = [will, item('sw0002', 'Boba Fett', 0.61)];
  const { page: q } = await open({ permissions: ['camera', 'clipboard-read', 'clipboard-write'] });
  await scan(q); await twSettled(q);
  const lay = await q.evaluate(() => { const m = document.querySelector('#results .match'), r = s => m.querySelector(s).getBoundingClientRect();
    return { n: document.querySelectorAll('#results .detail').length, notes: document.querySelectorAll('#results .market-note').length,
      marketBottom: r(':scope > .market').bottom, top: r(':scope > .detail').top, bottom: r(':scope > .detail').bottom, noteTop: r(':scope > .market-note').top, dlg: !!document.querySelector('#dlgInfo'), facts: document.querySelectorAll('.facts, [data-act="info"]').length }; });
  const kids1 = await cardKids(q);
  ok('D figure: after the picture and the name the card has, in this order, the buttons, the price row, the price links, the details block and - last - the note about the price links', kids1 === 'thumb > div > row > twrow > market > detail > note market-note' && lay.n === 1 && lay.notes === 1 &&
    lay.top >= lay.marketBottom - 0.5 && lay.noteTop >= lay.bottom - 0.5 && NOTE_OK.test(await noteAt(q)), JSON.stringify([kids1, lay, await noteAt(q)]));
  ok('D the old one-line facts row, its button and the details window are gone', !lay.dlg && lay.facts === 0, JSON.stringify(lay));
  let d = await detail(q), c = await card(q);
  ok('D figure: rows are year, theme, sets, number - in that order', d.order === '年份|主題|套組|編號' && d.rows['年份'] === '2019' && d.rows['主題'] === 'Stranger Things' && d.rows['套組'] === '3 個' && d.rows['編號'] === 'st003', JSON.stringify([d.order, d.rows]));
  ok('D figure: no Rebrickable 名稱 row when the catalogue has the same name', !('Rebrickable 名稱' in d.rows) && !('別名' in d.rows) && Object.keys(d.rows).length === 4, JSON.stringify(d.rows));
  ok('D figure: the details are there without a tap, under the first result only', c.details === 1 && d.msg === '' && d.parts.length === 4 && d.sets.length === 3 && await q.locator('.alts .detail').count() === 0, JSON.stringify(c));
  ok('D figure: the copy button carries the number and says what it copies', !!d.copy && d.copy.v === 'st003' && d.copy.name === '複製編號 st003' && d.copy.h >= 44, JSON.stringify(d.copy));
  ok('D figure: with a catalogue the BrickLink button is named as such', c.link === '到 BrickLink 看 ↗', c.link);
  ok('D figure: source note names Rebrickable, the version, and links to the figure there in a new tab', d.help[d.help.length - 1] === '年份、套組和零件資料來自 Rebrickable ↗（2026-12-26 的版本），不含價格。' && !!d.src && d.src.h === 'https://rebrickable.com/minifigs/fig-006407/' && d.src.tg === '_blank' && d.src.rel === 'noopener noreferrer', JSON.stringify([d.help, d.src]));
  // copy
  await q.evaluate(() => navigator.clipboard.writeText('something else'));
  await q.click('.detail [data-act="copy"]');
  const t1 = await toastSays(q, /^已複製 st003$/);
  ok('D copy: the number is on the clipboard and a toast says so', t1 && await q.evaluate(() => navigator.clipboard.readText()) === 'st003', await q.locator('#toastMsg').textContent() + ' / ' + await q.evaluate(() => navigator.clipboard.readText().catch(e => 'ERR ' + e.name)));
  ok('D copy: the card is not redrawn and focus stays on the copy button', await focusOf(q) === 'BUTTON[copy]', await focusOf(q));
  const e0 = errors.length;
  await hideToast(q);
  await q.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) } }));
  await q.click('.detail [data-act="copy"]');
  const t2 = await toastSays(q, /不讓網頁複製文字.*長按編號/);
  await hideToast(q);
  await q.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }));      // a page that is not served over https has no clipboard at all
  await q.click('.detail [data-act="copy"]');
  const t3 = await toastSays(q, /不讓網頁複製文字.*長按編號/);
  await q.waitForTimeout(100);
  ok('D copy: when the clipboard refuses, a toast says to copy by hand', t2, await q.locator('#toastMsg').textContent());
  ok('D copy: when there is no clipboard at all, the same toast', t3, await q.locator('#toastMsg').textContent());
  ok('D copy: a refused copy throws nothing', errors.length === e0, errors.slice(e0).join(' | '));
  ok('D copy: the number can be selected by hand, as the toast suggests', await q.evaluate(() => { const s = document.querySelector('.detail .dkv .mono'), cs = getComputedStyle(s); return cs.userSelect !== 'none' && cs.webkitUserSelect !== 'none'; }));
  await hideToast(q);

  /* ===== D2. parts list ===== */
  const p = d.parts;
  ok('D parts: one row per part, named from the file; a part the file has no name for shows its number', p.map(x => x.nm).join('|') === 'Hair Bowl Cut|Head, Will|Legs|nolabel', p.map(x => x.nm).join('|'));
  ok('D parts: colour, number and the quantity when more than one is needed', p.map(x => x.sub).join('|') === 'Black・88646|Light Flesh・3626cpr1|Red・970c00・要 3 個|nolabel', p.map(x => x.sub).join('|'));
  ok('D parts: pictures only for valid paths, from cdn.rebrickable.com; the others get the placeholder', p[0].img === RB + 'parts/elements/88646.jpg' && p[2].img === RB + 'thumbs/parts/ldraw/4/970c00.png/250x250p.jpg' && p[1].img === '' && p[1].ph && p[3].img === '' && p[3].ph && !p[0].ph, JSON.stringify(p.map(x => [x.img, x.ph])));
  ok('D parts: pictures are lazy, decorative and sent without a referrer', await q.evaluate(() => Array.from(document.querySelectorAll('.detail .plist img')).every(i => i.getAttribute('loading') === 'lazy' && i.getAttribute('alt') === '' && i.getAttribute('referrerpolicy') === 'no-referrer')));
  ok('D parts: heading counts pieces, nothing ticked yet', d.heads[0] === 'H3#partsHead:零件清單（已有 0／6）' && p.map(x => x.cnt).join(' ') === '0／1 0／1 0／3 0／1' && p.every(x => !x.done), d.heads[0] + ' ' + p.map(x => x.cnt).join(' '));
  ok('D parts: counter labels say the part, the colour, how many of how many, and what a tap does', p[0].aria === 'Hair Bowl Cut（Black）：已有 0 個，需要 1 個。按一下加 1 個' && p[2].aria === 'Legs（Red）：已有 0 個，需要 3 個。按一下加 1 個' && p[3].aria === 'nolabel：已有 0 個，需要 1 個。按一下加 1 個', JSON.stringify(p.map(x => x.aria)));
  ok('D parts: 全部都有 is on and 全部歸零 is off while nothing is ticked', d.all.on && !d.none.on && d.all.t === '全部都有' && d.none.t === '全部歸零', JSON.stringify([d.all, d.none]));
  // the counter of the part that needs three: 0 -> 1 -> 2 -> 3 -> 0
  const steps = [];
  for (let k = 0; k < 4; k++) {
    await q.fastClick('.detail [data-act="part-have"][data-i="2"]'); await q.waitForTimeout(60);
    const s = await detail(q); steps.push({ cnt: s.parts[2].cnt, done: s.parts[2].done, head: s.heads[0].split(':')[1], aria: s.parts[2].aria, focus: await focusOf(q), none: s.none.on, all: s.all.on });
  }
  const col = k => steps.map(s => String(s[k])).join(' | ');
  ok('D parts: a counter goes 0 -> 1 -> 2 -> 3 -> 0, done only when full', col('cnt') === '1／3 | 2／3 | 3／3 | 0／3' && col('done') === 'false | false | true | false', col('cnt') + ' ; ' + col('done'));
  ok('D parts: the heading count follows every tap', col('head') === '零件清單（已有 1／6） | 零件清單（已有 2／6） | 零件清單（已有 3／6） | 零件清單（已有 0／6）', col('head'));
  ok('D parts: the label follows too, and says a full counter goes back to zero', col('aria') === 'Legs（Red）：已有 1 個，需要 3 個。按一下加 1 個 | Legs（Red）：已有 2 個，需要 3 個。按一下加 1 個 | Legs（Red）：已有 3 個，需要 3 個。按一下歸零 | Legs（Red）：已有 0 個，需要 3 個。按一下加 1 個', col('aria'));
  ok('D parts: focus stays on the tapped counter', steps.every(s => s.focus === 'BUTTON[part-have:2]'), col('focus'));
  ok('D parts: 全部歸零 is on exactly while something is ticked; 全部都有 stays on until everything is', col('none') === 'true | true | true | false' && col('all') === 'true | true | true | true', col('none') + ' ; ' + col('all'));
  // keyboard
  await q.locator('.detail [data-act="part-have"][data-i="1"]').focus(); await q.keyboard.press('Enter'); await q.waitForTimeout(60);
  let s1 = await detail(q); const kb1 = [s1.parts[1].cnt, s1.parts[1].done, await focusOf(q)].join(',');
  await q.keyboard.press('Space'); await q.waitForTimeout(60);
  s1 = await detail(q); const kb2 = [s1.parts[1].cnt, s1.parts[1].done, await focusOf(q)].join(',');
  ok('D parts: Enter and Space work on a counter and focus stays on it', kb1 === '1／1,true,BUTTON[part-have:1]' && kb2 === '0／1,false,BUTTON[part-have:1]', kb1 + ' -> ' + kb2);
  // stored
  await q.fastClick('.detail [data-act="part-have"][data-i="0"]'); await q.waitForTimeout(60);
  ok('D parts: progress is stored under the figure number, per part and colour', await stored(q) === '{"st003":{"88646|0":1}}', await stored(q));
  await q.fastClick('.detail [data-act="part-all"]'); await q.waitForTimeout(60);
  s1 = await detail(q);
  ok('D parts: 全部都有 fills every counter, turns itself off and hands focus to 全部歸零', s1.parts.map(x => x.cnt).join(' ') === '1／1 1／1 3／3 1／1' && s1.parts.every(x => x.done) && s1.heads[0] === 'H3#partsHead:零件清單（已有 6／6）' && !s1.all.on && s1.none.on && await focusOf(q) === 'BUTTON[part-none]',
    JSON.stringify([s1.parts.map(x => x.cnt), s1.heads[0], s1.all, s1.none, await focusOf(q)]));
  ok('D parts: every part is stored after 全部都有', await stored(q) === '{"st003":{"88646|0":1,"3626cpr1|86":1,"970c00|4":3,"nolabel|999":1}}', await stored(q));
  await q.fastClick('.detail [data-act="part-none"]'); await q.waitForTimeout(60);
  s1 = await detail(q);
  ok('D parts: 全部歸零 empties every counter, turns itself off and hands focus to 全部都有', s1.parts.map(x => x.cnt).join(' ') === '0／1 0／1 0／3 0／1' && s1.parts.every(x => !x.done) && s1.heads[0] === 'H3#partsHead:零件清單（已有 0／6）' && s1.all.on && !s1.none.on && await focusOf(q) === 'BUTTON[part-all]',
    JSON.stringify([s1.parts.map(x => x.cnt), s1.heads[0], s1.all, s1.none, await focusOf(q)]));
  ok('D parts: nothing is left in storage for a figure with nothing ticked', await stored(q) === '{}', await stored(q));
  // leave 3 of 6 for the reload and history checks
  await q.fastClick('.detail [data-act="part-have"][data-i="0"]'); await q.fastClick('.detail [data-act="part-have"][data-i="2"]'); await q.fastClick('.detail [data-act="part-have"][data-i="2"]'); await q.waitForTimeout(60);
  const before = JSON.stringify(await detail(q));
  await q.fastClick('.match [data-act="add"]'); await q.waitForSelector('.match [data-act="edit"]');
  ok('D adding to the collection redraws the card with the same details and progress', JSON.stringify(await detail(q)) === before && (await detail(q)).heads[0] === 'H3#partsHead:零件清單（已有 3／6）');
  await hideToast(q);
  // crop and back
  await q.click('[data-act="crop"]'); await q.waitForSelector('[data-act="crop-cancel"]');
  const inCrop = await q.locator('#results .detail').count();
  await q.click('[data-act="crop-cancel"]'); await q.waitForSelector('#results .match');
  ok('D leaving the crop screen brings the details back as they were', inCrop === 0 && JSON.stringify(await detail(q)) === before);
  ok('D figure: only its own file was fetched, once, whatever was tapped', dataHits().join() === 'fig/st-0.json', dataHits().join());
  });

  /* ===== D3. sets list ===== */
  await section('sets list', async () => {
  reset(); useCat(); fakeItems = [will];
  const { page: q } = await open();
  await scan(q); await q.waitForSelector('#results .detail dl'); await q.waitForTimeout(450);
  await q.fastClick('.detail [data-act="part-have"][data-i="0"]'); await q.waitForTimeout(60);
  let d = await detail(q), c;
  ok('D sets: heading counts the sets; each row has number, name, year, and the quantity when above one; a row that leaves the app also has an arrow after the number and says where it goes', d.heads[1] === 'H3#setsHead:出現在這些套組（3）' &&
    d.sets.map(x => x.t).join('|') === '75810-1 The Upside Down（2019）|BOOK-1 ↗ A Book（2020）・內含 2 個（在新分頁開啟 Rebrickable）|K8672-1 Kit（2021）' && d.sets.map(x => x.num).join('|') === '75810-1|BOOK-1 ↗|K8672-1', JSON.stringify([d.heads, d.sets.map(x => x.t), d.sets.map(x => x.num)]));
  ok('D sets: with the set catalogue a set is an in-page link to its look-up, number in lower case', d.sets[0].h === '#find=75810-1' && d.sets[0].tg === null && d.sets[0].sl && !d.sets[0].sx && d.sets[0].hid === '' && d.sets[0].row && d.sets[2].h === '#find=k8672-1' && d.sets[2].tg === null && d.sets[2].sl && !d.sets[2].sx && d.sets[2].hid === '', JSON.stringify(d.sets));
  ok('D sets: a set the set files leave out (5th element 0) links to Rebrickable in a new tab instead', d.sets[1].h === 'https://rebrickable.com/sets/BOOK-1/' && d.sets[1].tg === '_blank' && d.sets[1].rel === 'noopener noreferrer' && !d.sets[1].sl, JSON.stringify(d.sets[1]));
  ok('D sets: that row is one link over the whole row (class sx, 44 px tall or more); "（在新分頁開啟 Rebrickable）" is inside it, for screen readers only', d.sets[1].sx && d.sets[1].row && d.sets[1].ah >= 44 && d.sets[1].hid === '（在新分頁開啟 Rebrickable）' && d.sets[1].hidBox === '1x1', JSON.stringify(d.sets[1]));
  ok('D sets: three sets need no 再列出 button and no 另外還有 note', d.more === null && !d.help.some(h => /另外還有/.test(h)), JSON.stringify(d.help));
  // st004: 11 of 14
  fakeItems = [figItem('st004', 'Mike Wheeler')]; await scan(q);
  d = await detail(q);
  ok('D Rebrickable 名稱 row carries the catalogue name when it differs from the recognised one', d.order === '年份|主題|套組|編號|Rebrickable 名稱' && d.rows['Rebrickable 名稱'] === 'Mike Wheeler, Blue Jacket' && d.rows['套組'] === '14 個', JSON.stringify([d.order, d.rows]));
  ok('D sets: more than 8 -> 8 shown and a button for the rest; the count in the heading is the total', d.sets.length === 8 && !!d.more && d.more.t === '再列出 3 個套組' && d.more.on && d.more.h >= 44 && d.heads[1] === 'H3#setsHead:出現在這些套組（14）' && !d.help.some(h => /另外還有/.test(h)), JSON.stringify([d.sets.length, d.more, d.heads, d.help]));
  await q.click('.detail [data-act="sets-more"]'); await q.waitForTimeout(80);
  d = await detail(q);
  ok('D sets: 再列出 shows all of them and the button goes away', d.sets.length === 11 && d.more === null && d.sets[8].t === 'SW911-1 Ninth（2020）・內含 2 個' && d.sets[10].t === '76010-1 Eleventh（2022）', JSON.stringify(d.sets.map(x => x.t)));
  ok('D sets: focus lands on the ninth set', await focusOf(q) === 'A:#find=sw911-1', await focusOf(q));
  ok('D sets: when the file lists fewer sets than there are, a note says how many are missing', d.help.indexOf('另外還有 3 個套組沒有列出。') >= 0, JSON.stringify(d.help));
  ok('D sets: links in the expanded part follow the same rule', d.sets[8].h === '#find=sw911-1' && d.sets[8].sl && d.sets[9].h === 'https://rebrickable.com/sets/GEAR-9/' && d.sets[9].tg === '_blank' && d.sets[9].rel === 'noopener noreferrer' && d.sets[1].h === 'https://rebrickable.com/sets/BOOK-2/' &&
    d.sets[9].t === 'GEAR-9 ↗ Tenth gear（2021）（在新分頁開啟 Rebrickable）' && d.sets[1].t === 'BOOK-2 ↗ Activity Book（2019）（在新分頁開啟 Rebrickable）' && [d.sets[1], d.sets[9]].every(x => x.sx && !x.sl && x.row && x.ah >= 44 && x.hidBox === '1x1') &&
    d.sets.filter(x => x.sx).length === 2 && d.sets.filter(x => x.sl).length === 9, JSON.stringify(d.sets.map(x => [x.h, x.t, x.sx, x.row])));
  await q.click('.match [data-act="add"]'); await q.waitForSelector('.match [data-act="edit"]');
  ok('D sets: the list stays expanded when the card is redrawn', (await detail(q)).sets.length === 11);
  await hideToast(q);
  // a rescan of a part of the same photo is a new result: its list starts folded
  await q.click('[data-act="crop"]'); await q.click('[data-act="crop-preset"][data-i="c"]');
  fakeItems = [figItem('st008', 'Nine Sets')];
  await scanBy(q, () => q.click('[data-act="crop-go"]'));
  d = await detail(q);
  ok('D sets: after rescanning a framed part of the photo, the new result\'s list starts folded', (await card(q)).id === 'st008' && d.sets.length === 8 && !!d.more && d.more.t === '再列出 1 個套組', JSON.stringify([d.sets.length, d.more]));
  // a double tap on 再列出 must not follow the set link that takes the button's place
  fakeItems = [figItem('st008', 'Nine Sets')]; await scan(q); await q.waitForTimeout(600);
  const pt = await q.evaluate(() => { const b = document.querySelector('.detail [data-act="sets-more"]'); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  if (pt) { await q.mouse.click(pt.x, pt.y); await q.mouse.click(pt.x, pt.y); await q.waitForTimeout(500); }
  const dbl = await q.evaluate(() => ({ hash: location.hash, title: document.querySelector('#viewTitle').textContent, n: document.querySelectorAll('.detail .slist > li').length }));
  ok('D sets: a double tap on 再列出 only opens the list, it does not follow the link that moved under the finger', !!pt && !/^#find=/.test(dbl.hash) && dbl.title === '掃描' && dbl.n === 9, JSON.stringify([!!pt, dbl]));
  if (/^#find=/.test(dbl.hash)) { await q.goBack(); await q.waitForFunction(() => !/^#find=/.test(location.hash)); await q.waitForTimeout(500); }
  // exactly 8, and 2 of 5
  fakeItems = [figItem('st005', 'Eight Sets')]; await scan(q);
  d = await detail(q);
  ok('D sets: exactly 8 sets are all shown, no button, no note', d.sets.length === 8 && d.more === null && !d.help.some(h => /另外還有/.test(h)) && d.heads[1] === 'H3#setsHead:出現在這些套組（8）', JSON.stringify([d.sets.length, d.more, d.help]));
  fakeItems = [figItem('st006', 'Two Of Five')]; await scan(q);
  d = await detail(q);
  ok('D sets: 2 listed of 5 -> both shown, heading and row say 5, note says 3 are not listed', d.sets.length === 2 && d.more === null && d.heads[1] === 'H3#setsHead:出現在這些套組（5）' && d.rows['套組'] === '5 個' && d.help.indexOf('另外還有 3 個套組沒有列出。') >= 0, JSON.stringify([d.heads, d.rows, d.help]));
  fakeItems = [figItem('st007', 'Plain Figure')]; await scan(q);
  d = await detail(q);
  ok('D a figure the catalogue knows nothing more about: only the number row and a sentence, no empty headings', d.order === '編號' && d.heads.length === 0 && d.parts.length === 0 && d.sets.length === 0 && d.help[0] === '目錄裡沒有這一款的零件和套組資料。' && d.all === null, JSON.stringify(d));
  ok('D source note has no link when the file has no Rebrickable id for the figure', d.help[d.help.length - 1] === '年份、套組和零件資料來自 Rebrickable（2026-12-26 的版本），不含價格。' && d.src === null, JSON.stringify(d.help));
  ok('D six figures of one file: still a single request for it', dataHits().filter(h => h === 'fig/st-0.json').length === 1, dataHits().join());
  // follow an in-page set link and come back
  fakeItems = [will]; await scan(q); cat.hits = [];
  await q.click('.detail .slist a.sl'); await q.waitForFunction(() => location.hash === '#find=75810-1' && !!document.querySelector('#results .match.typed .flist'), null, { timeout: 15000 });
  const hop = await q.evaluate(() => ({ title: document.querySelector('#viewTitle').textContent, name: document.querySelector('.match h2').textContent, id: document.querySelector('.match .tag.id').textContent, find: document.querySelector('#view-scan').classList.contains('finding') }));
  ok('D sets: tapping an in-page set link opens that set\'s look-up in this page', hop.title === '查編號' && hop.name === 'The Upside Down' && hop.id === '75810-1' && hop.find, JSON.stringify(hop));
  ok('D sets: the look-up fetched the one set file', dataHits().join() === 'set/n-303.json', dataHits().join());
  await q.goBack(); await q.waitForFunction(() => location.hash !== '#find=75810-1' && !!document.querySelector('#results .match:not(.typed) .plist'), null, { timeout: 15000 });
  d = await detail(q); c = await card(q);
  ok('D sets: back returns to the scan result with its details and progress', c.head === '最可能的結果' && c.id === 'st003' && d.heads[0] === 'H3#partsHead:零件清單（已有 1／6）' && d.sets.length === 3, JSON.stringify([c, d.heads]));
  });

  /* ===== D4. progress survives a reload; a history entry shows the details too ===== */
  await section('reload and history', async () => {
  reset(); useCat(); fakeItems = [will];
  const { page: q } = await open();
  await scan(q); await q.waitForSelector('#results .detail dl'); await q.waitForTimeout(450);
  await q.fastClick('.detail [data-act="part-have"][data-i="0"]'); await q.fastClick('.detail [data-act="part-have"][data-i="2"]'); await q.fastClick('.detail [data-act="part-have"][data-i="2"]'); await q.waitForTimeout(80);
  let d, c;
  await load(q, true); cat.hits = []; cat.delay = 700;
  await spy(q);
  await q.click('.tabbar a[data-tab="history"]'); await q.waitForSelector('[data-act="hist-open"]');
  const histTop = await q.locator('[data-act="hist-open"]').first().textContent();
  await q.locator('[data-act="hist-open"]').first().click();
  await q.waitForSelector('#results .match'); const hf1 = await focusOf(q), pos1 = await above(q), note1 = await noteAt(q);
  await q.waitForSelector('#results .detail dl', { timeout: 15000 });
  d = await detail(q); c = await card(q);
  const hst = await states(q);
  ok('D history: an opened entry gets the details too', /Will Byers/.test(histTop) && c.head === '當時的結果' && c.id === 'st003' && d.order === '年份|主題|套組|編號' && d.parts.length === 4 && d.sets.length === 3 && dataHits().join() === 'fig/st-0.json', JSON.stringify([histTop, c, d.order, dataHits()]));
  ok('D history: while the file is on its way the block is one line, then the details; nothing above moves, focus stays', hst.join(' > ') === 'st003|msg:查詢年 > st003|full:st003:Hair Bowl Cut' && pos1 === await above(q) && hf1 === 'H2#resHead' && await focusOf(q) === 'H2#resHead', hst.join(' > ') + ' ' + hf1 + ' ' + await focusOf(q) + ' ' + pos1 + ' // ' + await above(q));
  ok('D history: the note about the price links stays the last thing on the card, right under the block, before and after the details arrive', NOTE_OK.test(note1) && note1 === await noteAt(q), note1 + ' // ' + await noteAt(q));
  ok('D parts: progress survives a reload', d.parts.map(x => x.cnt).join(' ') === '1／1 0／1 2／3 0／1' && d.heads[0] === 'H3#partsHead:零件清單（已有 3／6）' && d.parts[0].done && !d.parts[2].done && d.none.on && d.all.on, JSON.stringify([d.parts.map(x => x.cnt), d.heads[0]]));
  await q.waitForTimeout(450);
  await q.fastClick('.detail [data-act="part-have"][data-i="2"]'); await q.waitForTimeout(60);
  ok('D history: counters work on an opened entry', (await detail(q)).parts[2].cnt === '3／3' && await stored(q) === '{"st003":{"88646|0":1,"970c00|4":3}}', await stored(q));
  // storage refuses the next tick: said in place, without moving the counters
  cat.delay = 0;
  const y0 = await q.evaluate(() => Math.round(document.querySelector('.detail [data-act="part-have"][data-i="1"]').getBoundingClientRect().top + window.scrollY));
  await q.evaluate(() => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'mfs.build') throw new DOMException('full', 'QuotaExceededError'); return o.call(this, k, v); }; });
  await q.fastClick('.detail [data-act="part-have"][data-i="1"]'); await q.waitForTimeout(80);
  const warn = await q.evaluate(() => { const a = document.querySelector('.detail [role="alert"]'); return { t: a ? a.textContent : '', y: Math.round(document.querySelector('.detail [data-act="part-have"][data-i="1"]').getBoundingClientRect().top + window.scrollY), cnt: document.querySelector('.detail [data-act="part-have"][data-i="1"]').textContent }; });
  ok('D parts: a tick that could not be stored says so, still counts on screen, and the counters do not move', /沒有存成功/.test(warn.t) && warn.cnt === '1／1' && warn.y === y0 && await focusOf(q) === 'BUTTON[part-have:1]', JSON.stringify([warn, y0]));
  });

  /* ===== D5. without the set files (meta has no "sets") the sets are BrickLink links as before, and a recognised set gets no block ===== */
  await section('without the set files', async () => {
  reset(); useCat(FILES(), META_NOSETS); fakeItems = [will];
  const { page: q } = await open();
  await scan(q);
  let d = await detail(q);
  ok('D no set files: every set of a figure is a BrickLink link in a new tab, flagged or not', d.sets.length === 3 && d.sets[0].h === BLSET + '75810-1' && d.sets[1].h === BLSET + 'BOOK-1' && d.sets[2].h === BLSET + 'K8672-1' && d.sets.every(x => x.tg === '_blank' && x.rel === 'noopener noreferrer' && !x.sl), JSON.stringify(d.sets));
  ok('D no set files: link text is the number with an arrow, then name, year and the quantity when above one; then, for screen readers only, that it opens BrickLink in a new tab',
    d.sets.map(x => x.t).join('|') === '75810-1 ↗ The Upside Down（2019）（在新分頁開啟 BrickLink）|BOOK-1 ↗ A Book（2020）・內含 2 個（在新分頁開啟 BrickLink）|K8672-1 ↗ Kit（2021）（在新分頁開啟 BrickLink）' &&
    d.sets.map(x => x.num).join('|') === '75810-1 ↗|BOOK-1 ↗|K8672-1 ↗' && d.sets.every(x => x.hid === '（在新分頁開啟 BrickLink）' && x.hidBox === '1x1'), JSON.stringify(d.sets.map(x => [x.t, x.num, x.hid, x.hidBox])));
  ok('D no set files: every row is one link over the whole row (class sx), 44 px tall or more', d.sets.every(x => x.sx && x.row && x.ah >= 44), JSON.stringify(d.sets.map(x => [x.sx, x.row, x.ah])));
  ok('D no set files: no in-page look-up links in the block', await q.locator('.detail a[href^="#"]').count() === 0);
  fakeItems = [setItem('75810-1', 'The Upside Down')]; await scan(q); await q.waitForTimeout(300);
  const c = await card(q);
  ok('D no set files: a recognised set has no details block, its link keeps the general label, and no set file is asked for', c.details === 0 && c.link === '看詳細資料 ↗' && !dataHits().some(h => /^set\//.test(h)), JSON.stringify([c, dataHits()]));
  });

  /* ===== D6. a recognised set ===== */
  await section('recognised set', async () => {
  reset(); useCat(); fakeItems = [setItem('75810-1', 'The Upside Down')];
  const { page: q } = await open({ permissions: ['camera', 'clipboard-read', 'clipboard-write'] });
  await spy(q); await scan(q); await twSettled(q);
  let d = await detail(q), c = await card(q);
  ok('D set: rows are year, theme, pieces, figures, number - in that order', d.order === '年份|主題|零件數|人偶|編號' && d.rows['年份'] === '2019' && d.rows['主題'] === 'Stranger Things' && d.rows['零件數'] === '2,287' && d.rows['人偶'] === '8 款' && d.rows['編號'] === '75810-1', JSON.stringify([d.order, d.rows]));
  ok('D set: the card is complete when it first appears; the details block is followed only by the note about the price links', (await states(q)).join(' > ') === '75810-1|full:75810-1:Will Byers' && c.details === 1 && await cardKids(q) === 'thumb > div > row > twrow > market > detail > note market-note' && NOTE_OK.test(await noteAt(q)),
    (await states(q)).join(' > ') + ' ' + await cardKids(q) + ' ' + await noteAt(q));
  ok('D set: figure list under an h3 that counts all figures', d.heads.join() === 'H3#figsHead:裡面的人偶（8 款）' && d.figs.length === 3, JSON.stringify(d.heads));
  ok('D set: a figure row has picture, name, BrickLink number and the quantity when above one', d.figs[0].img === RB + 'thumbs/sets/fig-006407/60531.jpg/250x250p.jpg' && d.figs[0].nm === 'Will Byers' && d.figs[0].sub === 'st003' && d.figs[1].img === 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/st004/0.webp' && d.figs[1].nm === 'Mike Wheeler, Blue Jacket' && d.figs[1].sub === 'st004・2 個', JSON.stringify(d.figs));
  ok('D set: each figure with a number is an in-page link to its look-up', d.figs[0].link === '#find=st003' && d.figs[1].link === '#find=st004' && d.figs[0].tg === null && d.figs[1].tg === null && d.figs[0].h >= 44 && d.figs[1].h >= 44, JSON.stringify(d.figs.map(x => [x.link, x.tg, x.h])));
  ok('D set: a figure without a BrickLink number is listed, says so, and is not a link', d.figs[2].link === null && d.figs[2].nm === 'Demogorgon (no number)' && d.figs[2].sub === '沒有 BrickLink 編號' && d.figs[2].img === RB + 'thumbs/sets/fig-009999/1.jpg/250x250p.jpg', JSON.stringify(d.figs[2]));
  ok('D set: more figures than the file lists -> a note says how many', d.help.indexOf('另外還有 5 款沒有列出。') >= 0, JSON.stringify(d.help));
  ok('D set: the source note links to the set on Rebrickable in a new tab (a plain numeric number is the same there); no parts list and no part buttons on a set', d.help[d.help.length - 1] === '年份、零件數和人偶資料來自 Rebrickable ↗（2026-12-26 的版本），不含價格。' &&
    !!d.src && d.src.h === 'https://rebrickable.com/sets/75810-1/' && d.src.tg === '_blank' && d.src.rel === 'noopener noreferrer' && d.parts.length === 0 && d.all === null && d.sets.length === 0, JSON.stringify([d.help, d.src]));
  ok('D set: figure pictures are lazy, decorative and sent without a referrer', await q.evaluate(() => { const l = Array.from(document.querySelectorAll('.detail .flist img')); return l.length === 3 && l.every(i => i.getAttribute('loading') === 'lazy' && i.getAttribute('alt') === '' && i.getAttribute('referrerpolicy') === 'no-referrer'); }));
  ok('D set: only its own set file was fetched - no figure file for the figures inside', dataHits().join() === 'set/n-303.json' && c.link === '到 BrickLink 看 ↗', dataHits().join() + ' ' + c.link);
  await q.evaluate(() => navigator.clipboard.writeText('something else'));
  await q.click('.detail [data-act="copy"]');
  const t1 = await toastSays(q, /^已複製 75810-1$/);
  ok('D set: the copy button copies the set number', t1 && d.copy.v === '75810-1' && d.copy.name === '複製編號 75810-1' && await q.evaluate(() => navigator.clipboard.readText()) === '75810-1', await q.locator('#toastMsg').textContent());
  await hideToast(q);
  // follow a figure link and come back
  await q.click('.detail .flist a.fr'); await q.waitForFunction(() => location.hash === '#find=st003' && !!document.querySelector('#results .match.typed .plist'), null, { timeout: 15000 });
  const hop = await q.evaluate(() => ({ title: document.querySelector('#viewTitle').textContent, name: document.querySelector('.match h2').textContent, id: document.querySelector('.match .tag.id').textContent }));
  ok('D set: tapping a figure opens that figure\'s look-up in this page, with its parts list', hop.title === '查編號' && hop.name === 'Will Byers' && hop.id === 'st003' && dataHits().join() === 'set/n-303.json,fig/st-0.json', JSON.stringify([hop, dataHits()]));
  await q.goBack(); await q.waitForFunction(() => !/^#find=/.test(location.hash) && !!document.querySelector('#results .match:not(.typed) .flist'), null, { timeout: 15000 });
  ok('D set: back returns to the recognised set with its figure list', (await card(q)).id === '75810-1' && (await detail(q)).figs.length === 3);
  // a set without figures
  await q.waitForTimeout(450);
  fakeItems = [setItem('75811-1', 'Empty Box')]; await scan(q);
  d = await detail(q);
  ok('D set without figures: no 人偶 row, no list, no heading - a sentence instead', d.order === '年份|主題|零件數|編號' && d.rows['零件數'] === '12' && d.figs.length === 0 && d.heads.length === 0 && d.help[0] === '目錄裡沒有記錄這個套組有人偶。', JSON.stringify([d.order, d.heads, d.help]));
  // a set BrickLink files under its own number
  cat.hits = []; fakeItems = [setItem('col04-10', 'Hazmat Guy, Series 4', { category: 'Collectible Minifigures' })]; await scan(q);
  d = await detail(q); c = await card(q);
  await q.click('.detail [data-act="copy"]');
  const t2 = await toastSays(q, /^已複製 col04-10$/);
  ok('D set with "bl": found in the file named after its letters, the BrickLink number is shown and copied', dataHits().join() === 'set/a-col.json' && c.id === 'col04-10' && d.rows['編號'] === 'col04-10' && d.copy.v === 'col04-10' && t2 && await q.evaluate(() => navigator.clipboard.readText()) === 'col04-10' && d.figs.length === 1 && d.figs[0].link === '#find=col058' &&
    c.href === BLSET + 'col04-10', JSON.stringify([dataHits(), c, d.rows, d.copy]));
  ok('D set with "bl" and "rb": one more row, after the number, gives the Rebrickable number; the source note links to the set there under that number', d.order === '年份|主題|零件數|人偶|編號|Rebrickable 編號' && d.rows['Rebrickable 編號'] === '8804-10' &&
    d.help[d.help.length - 1] === '年份、零件數和人偶資料來自 Rebrickable ↗（2026-12-26 的版本），不含價格。' && !!d.src && d.src.h === 'https://rebrickable.com/sets/8804-10/' && d.src.tg === '_blank' && d.src.rel === 'noopener noreferrer', JSON.stringify([d.order, d.rows, d.help, d.src]));
  ok('D set with "bl" and "rb": the Rebrickable number is plain text with no copy button of its own', await q.evaluate(() => { const dt = Array.from(document.querySelectorAll('.detail dl.dkv > dt')).find(x => x.textContent === 'Rebrickable 編號'), dd = dt && dt.nextElementSibling;
    return !!dd && dd.querySelectorAll('button, a').length === 0 && dd.querySelector('.mono').textContent === '8804-10' && document.querySelectorAll('.detail [data-act="copy"]').length === 1; }));
  await hideToast(q);
  fakeItems = [setItem('col04-11', 'No Rebrickable Number', { category: 'Collectible Minifigures' })]; await scan(q);
  d = await detail(q); c = await card(q);
  ok('D set with "bl" but no "rb": no Rebrickable 編號 row; a number that is not plain digits gets no link in the source note', c.id === 'col04-11' && d.order === '年份|主題|零件數|人偶|編號' && d.rows['編號'] === 'col04-11' && d.src === null &&
    d.help[d.help.length - 1] === '年份、零件數和人偶資料來自 Rebrickable（2026-12-26 的版本），不含價格。', JSON.stringify([c, d.order, d.help, d.src]));
  cat.hits = []; fakeItems = [setItem('8804-10', 'Minifigure Series 4 Hazmat Guy', { category: 'Collectible Minifigures' })]; await scan(q);
  d = await detail(q); c = await card(q);
  ok('D set with "bl" recognised under its other number: the number row, the copy button and the tag on the card agree', d.rows['編號'] === c.id && d.copy.v === c.id && d.order === '年份|主題|零件數|人偶|編號|Rebrickable 編號|Rebrickable 名稱' && d.rows['Rebrickable 名稱'] === 'Hazmat Guy, Series 4' && d.msg === '' && d.figs.length === 1 &&
    dataHits().join() === 'set/n-35.json', JSON.stringify([c, d.rows, d.copy, dataHits()]));
  ok('D set with "bl" recognised under its other number: tag, number row, copy button and the BrickLink link all use BrickLink\'s number (col04-10); 8804-10 is the Rebrickable 編號', c.id === 'col04-10' && d.rows['編號'] === 'col04-10' && d.copy.v === 'col04-10' && d.copy.name === '複製編號 col04-10' &&
    c.href === BLSET + 'col04-10' && d.rows['Rebrickable 編號'] === '8804-10', JSON.stringify([c, d.rows, d.copy]));
  // not in the set files
  cat.hits = []; fakeItems = [setItem('75899-1', 'Not Listed')]; await scan(q); await q.waitForTimeout(200);
  d = await detail(q);
  const miss1 = d && d.msg, r1 = d && d.retry;
  fakeItems = [setItem('10000-1', 'No File')]; await scan(q); await q.waitForTimeout(200);
  d = await detail(q);
  ok('D set: a number missing from its file, and a missing file, both say the catalogue does not have it yet - no retry', miss1 === '目錄裡還沒有這一款的年份和裡面的人偶。' && r1 === null && !!d && d.msg === '目錄裡還沒有這一款的年份和裡面的人偶。' && d.retry === null && d.order === '' && dataHits().join() === 'set/n-40.json',
    JSON.stringify([miss1, d && d.msg, dataHits()]));
  });

  /* ===== D7. states: slow, fast, failed, missing, no catalogue ===== */
  await section('slow catalogue', async () => {
  // slow: the card comes first with one line, the details follow; nothing above moves, focus stays
  reset(); useCat(); cat.delay = 3000; fakeItems = [will];
  const { page: q } = await open();
  await q.locator('[data-act="pick"]').first().focus();
  await spy(q); await scan(q);
  const d1 = await detail(q), f1 = await focusOf(q);
  await twSettled(q);
  const pos1 = await above(q), note1 = await noteAt(q);
  ok('D slow catalogue: the card appears first with a single line saying it is looking, no button in it', !!d1 && d1.msg === '查詢年份、套組和零件清單…' && d1.order === '' && d1.retry === null && await q.locator('.detail button, .detail a').count() === 0 && f1 === 'H2#resHead', JSON.stringify([d1, f1]));
  await q.locator('.market a').nth(1).focus();
  await q.waitForSelector('#results .detail dl', { timeout: 20000 });
  const d2 = await detail(q);
  ok('D slow catalogue: then the details replace that line', d2.order === '年份|主題|套組|編號' && d2.parts.length === 4 && (await states(q)).join(' > ') === 'st003|msg:查詢年 > st003|full:st003:Hair Bowl Cut', (await states(q)).join(' > '));
  ok('D slow catalogue: the buttons and links above do not move when the details arrive', pos1 === await above(q), pos1 + ' // ' + await above(q));
  ok('D slow catalogue: the note about the price links is the last thing on the card, right under the block, while it is one line and when the details are there', NOTE_OK.test(note1) && note1 === await noteAt(q), note1 + ' // ' + await noteAt(q));
  ok('D slow catalogue: a focused price link keeps focus when the details arrive', await q.evaluate(() => document.activeElement && document.activeElement.textContent.trim()) === '蝦皮 ↗', await focusOf(q));
  });
  await section('fast catalogue', async () => {
  // fast: never the one-liner
  reset(); useCat(); cat.delay = 200; fakeItems = [will];
  const { page: q } = await open();
  await spy(q); await scan(q); await q.waitForTimeout(400);
  const st = await states(q);
  ok('D fast catalogue: the card is complete the first time it shows - the one-liner never appears', st.join(' > ') === 'st003|full:st003:Hair Bowl Cut', st.join(' > '));
  // the same figure again: from memory, still complete at once, no second request
  await scan(q); await q.waitForTimeout(200);
  ok('D fast catalogue: scanning the same figure again asks for nothing more', dataHits().join() === 'fig/st-0.json' && (await states(q)).every(s => s === '-' || s === 'st003|full:st003:Hair Bowl Cut'), dataHits().join() + ' ' + (await states(q)).join(' > '));
  });
  await section('failed catalogue and retry', async () => {
  // failed -> retry (fails again) -> retry (works)
  reset(); useCat(); cat.mode = 'fail'; fakeItems = [will];
  const { page: q } = await open();
  await scan(q); await twSettled(q);
  let d = await detail(q);
  const pos1 = await above(q);
  ok('D failed catalogue: one line says it could not be read, with a 再試一次 button of 44 px', !!d && d.msg === '讀不到年份、套組和零件清單，可能是網路不穩。再試一次' && !!d.retry && d.retry.t === '再試一次' && d.retry.h >= 44 && d.order === '', JSON.stringify(d));
  ok('D failed catalogue: no retry by itself', dataHits().join() === 'fig/st-0.json', dataHits().join());
  cat.delay = 500; await spy(q);
  await q.click('.detail [data-act="info-retry"]');
  await q.waitForFunction(() => window.__st.length >= 2, null, { timeout: 15000 });
  d = await detail(q);
  ok('D failed catalogue: 再試一次 shows the looking line, and when it fails again the button is back with focus on it', (await states(q)).join(' > ') === 'st003|msg:查詢年 > st003|msg:讀不到' && !!d.retry && await focusOf(q) === 'BUTTON[info-retry]' && dataHits().join() === 'fig/st-0.json,fig/st-0.json', (await states(q)).join(' > ') + ' ' + await focusOf(q) + ' ' + dataHits().join());
  const hh = await heights(q), hFail = await q.evaluate(() => document.querySelector('#results .detail').offsetHeight);
  ok('D failed catalogue: the looking line is as tall as the failure line, so 再試一次 moves nothing below it', hh.length === 2 && hh[0] === hh[1] && hh[1] === hFail && hFail >= 44, JSON.stringify([hh, hFail]));
  cat.mode = 'on'; cat.delay = 300;
  await q.click('.detail [data-act="info-retry"]');
  await q.waitForSelector('#results .detail dl', { timeout: 15000 }); await q.waitForTimeout(100);
  d = await detail(q);
  ok('D failed catalogue: 再試一次 works once the file can be read', d.order === '年份|主題|套組|編號' && d.parts.length === 4 && d.retry === null && pos1 === await above(q) && NOTE_OK.test(await noteAt(q)), JSON.stringify([d.order, pos1 === await above(q), pos1, await above(q), await noteAt(q)]));
  ok('D failed catalogue: after a retry that worked, focus is on the first heading inside the details that arrived', d.heads.length === 2 && await focusOf(q) === d.heads[0].split(':')[0] && await focusOf(q) === 'H3#partsHead', await focusOf(q) + ' ' + JSON.stringify(d.heads));
  const said1 = await srSays(q, '年份和清單已經補上');
  ok('D failed catalogue: a retry that worked is announced', said1 === '年份和清單已經補上', said1);
  // a recognised set, failing
  cat.mode = 'fail'; cat.delay = 0; fakeItems = [setItem('75810-1', 'The Upside Down')]; await scan(q);
  d = await detail(q);
  ok('D failed catalogue, set: the line names what a set has', !!d && d.msg === '讀不到年份和裡面的人偶，可能是網路不穩。再試一次' && !!d.retry, JSON.stringify(d));
  cat.mode = 'on';
  await q.click('.detail [data-act="info-retry"]'); await q.waitForSelector('#results .detail .flist', { timeout: 15000 });
  ok('D failed catalogue, set: 再試一次 brings the figure list', (await detail(q)).figs.length === 3);
  const said2 = await srSays(q, '年份和清單已經補上');
  ok('D failed catalogue, set: focus is on the heading of the figure list and the outcome is announced', await focusOf(q) === 'H3#figsHead' && said2 === '年份和清單已經補上', await focusOf(q) + ' ' + said2);
  // a retry that reaches the catalogue and learns it has no such figure
  cat.mode = 'fail'; fakeItems = [figItem('zz001', 'Not Listed Anywhere')]; await scan(q);
  const before3 = await detail(q);
  cat.mode = 'on';
  await q.click('.detail [data-act="info-retry"]');
  const said3 = await srSays(q, '目錄裡還沒有這一款的資料');
  d = await detail(q);
  ok('D failed catalogue: a retry that learns the catalogue has no such figure says so in the block, with no button left, and announces it; focus is on the heading of the result', !!before3.retry && d.msg === '目錄裡還沒有這一款的年份、套組和零件清單。' && d.retry === null &&
    said3 === '目錄裡還沒有這一款的資料' && await focusOf(q) === 'H2#resHead', JSON.stringify([before3.msg, d.msg, d.retry, said3, await focusOf(q)]));
  });
  await section('slow, then failed', async () => {
  // the card is already up with the looking line when the request fails
  reset(); useCat(); cat.mode = 'fail'; cat.delay = 2800; fakeItems = [will];
  const { page: q } = await open();
  await spy(q); await scan(q); await twSettled(q);
  const d1 = await detail(q), pos1 = await above(q), f1 = await focusOf(q);
  await q.waitForSelector('.detail [data-act="info-retry"]', { timeout: 20000 });
  const d2 = await detail(q), hh = await heights(q);
  ok('D slow and then failed: the looking line turns into the failure line with 再試一次', d1.msg === '查詢年份、套組和零件清單…' && d1.retry === null && /^讀不到年份、套組和零件清單/.test(d2.msg) && !!d2.retry && (await states(q)).join(' > ') === 'st003|msg:查詢年 > st003|msg:讀不到', (await states(q)).join(' > '));
  ok('D slow and then failed: nothing moves and focus is left where it was', pos1 === await above(q) && hh[0] === hh[1] && f1 !== 'body' && await focusOf(q) === f1, JSON.stringify([hh, f1, await focusOf(q)]));
  ok('D slow and then failed: one request, no retry by itself', dataHits().join() === 'fig/st-0.json', dataHits().join());
  });
  await section('missing numbers and files', async () => {
  // missing number, missing file, odd number, a part, a file that is not JSON
  reset(); useCat(); cat.files['fig/bad-0.json'] = '{"figs": {"bad001": '; fakeItems = [figItem('st099', 'Unknown Kid')];
  const { page: q } = await open();
  await scan(q); await q.waitForTimeout(200);
  let d = await detail(q);
  const a = [d && d.msg, d && d.retry, dataHits().join()];
  cat.hits = []; fakeItems = [figItem('sw0001a', 'Battle Droid', { category: 'Star Wars' })]; await scan(q); await q.waitForTimeout(200);
  d = await detail(q);
  const b = [d && d.msg, d && d.retry, dataHits().join()];
  ok('D a number missing from its file says the catalogue does not have it yet, no retry', a[0] === '目錄裡還沒有這一款的年份、套組和零件清單。' && a[1] === null && a[2] === 'fig/st-0.json', JSON.stringify(a));
  ok('D a missing file (404) says the same, no retry', b[0] === '目錄裡還沒有這一款的年份、套組和零件清單。' && b[1] === null && b[2] === 'fig/sw-0.json', JSON.stringify(b));
  cat.hits = []; fakeItems = [figItem('sw 0001', 'Spaced')]; await scan(q); await q.waitForTimeout(200);
  d = await detail(q);
  ok('D a number the catalogue cannot hold: same sentence, and no file is asked for', !!d && d.msg === '目錄裡還沒有這一款的年份、套組和零件清單。' && d.retry === null && dataHits().length === 0, JSON.stringify([d && d.msg, dataHits()]));
  fakeItems = [figItem('bad001', 'Broken File')]; await scan(q); await q.waitForTimeout(200);
  d = await detail(q);
  ok('D a file that is not valid JSON counts as unreadable: the retry line, nothing thrown', !!d && /^讀不到年份、套組和零件清單/.test(d.msg) && !!d.retry, JSON.stringify(d));
  fakeItems = [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001' }] })];
  cat.hits = []; await scan(q); await q.waitForTimeout(200);
  const c = await card(q);
  ok('D a part has no details block and no catalogue request, and its link keeps the general label', c.details === 0 && c.link === '看詳細資料 ↗' && dataHits().length === 0, JSON.stringify([c, dataHits()]));
  });
  await section('no catalogue', async () => {
  // no catalogue at all
  reset(); fakeItems = [will];
  const { page: q } = await open();
  await scan(q); await q.waitForTimeout(400);
  let c = await card(q);
  const a = [c.details, c.link, cat.hits.join()];
  fakeItems = [setItem('75810-1', 'The Upside Down')]; await scan(q); await q.waitForTimeout(400);
  c = await card(q);
  ok('D no catalogue: a figure has no details block at all, the link reads 看詳細資料, only meta.json was asked for', a[0] === 0 && a[1] === '看詳細資料 ↗' && a[2] === 'meta.json', JSON.stringify(a));
  ok('D no catalogue: the same for a set', c.details === 0 && c.link === '看詳細資料 ↗' && cat.hits.join() === 'meta.json', JSON.stringify([c, cat.hits]));
  });
  await section('meta.json late', async () => {
  // the catalogue's meta.json arrives after the first result: the block is added then
  reset(); useCat(); cat.metaDelay = 3500; fakeItems = [will];
  const { page: q } = await open(null, true);
  await openScan(q); await spy(q); await scan(q);
  const c1 = await card(q);
  await q.waitForSelector('#results .detail dl', { timeout: 20000 });
  const st = await states(q), c2 = await card(q);
  ok('D meta.json later than the first result: the card is shown without the block, then gets it', c1.details === 0 && c1.link === '看詳細資料 ↗' && st[0] === 'st003|nodetail' && st[st.length - 1] === 'st003|full:st003:Hair Bowl Cut' && c2.link === '到 BrickLink 看 ↗', JSON.stringify([c1, st, c2]));
  });

  /* ===== D8. a new result never shows the previous one's details ===== */
  await section('rescan with another figure', async () => {
  reset(); useCat(); fakeItems = [will];
  const { page: q } = await open();
  await scan(q); await q.waitForSelector('#results .detail dl'); await q.waitForTimeout(450);
  await q.fastClick('.detail [data-act="part-have"][data-i="0"]');
  // B is in another file, which is slow
  await spy(q); cat.delay = 2500; fakeItems = [figItem('hp010', 'Harry', { category: 'Harry Potter' })];
  await scan(q);
  const mid = await detail(q);
  await q.waitForSelector('#results .detail dl', { timeout: 20000 });
  let st = await states(q), d = await detail(q);
  ok('D rescan with another figure: its card waits with the one-liner, never with the previous figure\'s details', st.join(' > ') === '- > hp010|msg:查詢年 > hp010|full:hp010:Wand' && mid.msg === '查詢年份、套組和零件清單…', st.join(' > '));
  ok('D rescan with another figure: then its own details, with its own progress', d.rows['年份'] === '2001' && d.rows['主題'] === 'Harry Potter' && d.copy.v === 'hp010' && d.parts.length === 1 && d.parts[0].cnt === '0／2' && d.sets[0].h === '#find=4708-1', JSON.stringify([d.rows, d.parts]));
  });
  await section('late answer', async () => {
  // A's answer arrives after B replaced it
  reset(); useCat(); cat.delay = 2500; fakeItems = [will];
  const { page: q } = await open();
  await scan(q);
  const a = await detail(q);
  cat.delay = 0; fakeItems = [figItem('hp010', 'Harry', { category: 'Harry Potter' })];
  await spy(q); await scan(q); await q.waitForTimeout(2900);
  const st = await states(q), d = await detail(q);
  ok('D a late answer for a replaced result leaves the new card alone', a.msg === '查詢年份、套組和零件清單…' && st.join(' > ') === '- > hp010|full:hp010:Wand' && d.copy.v === 'hp010' && d.rows['年份'] === '2001', st.join(' > '));
  // ... and a part after a figure has no block left over
  fakeItems = [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick' })]; await scan(q); await q.waitForTimeout(300);
  ok('D a part scanned after a figure has no block left over', (await card(q)).details === 0 && (await card(q)).name === 'Brick 2 x 4');
  });
  await section('answer during cropping', async () => {
  // the answer arrives while the crop screen is up: the details are there when it closes
  reset(); useCat(); cat.delay = 4000; fakeItems = [will];
  const { page: q } = await open();
  let answered = false;
  const answer = q.waitForResponse(r => /\/data\/fig\/st-0\.json$/.test(r.url()), { timeout: 30000 }).then(() => { answered = true; });
  await scan(q);
  const a = await detail(q);
  await q.click('[data-act="crop"]'); await q.waitForSelector('[data-act="crop-cancel"]');
  const early = !answered;      // the crop screen has to be up before the answer for this to test anything
  await answer; await q.waitForTimeout(400);
  const inCrop = await q.locator('#results .detail').count();
  await q.click('[data-act="crop-cancel"]'); await q.waitForSelector('#results .match');
  const d = await detail(q);
  ok('D an answer that arrives during cropping does not break the crop screen, and the details are there afterwards', early && a.msg === '查詢年份、套組和零件清單…' && inCrop === 0 && !!d && d.order === '年份|主題|套組|編號' && d.parts.length === 4, JSON.stringify([early, a.msg, inCrop, d && d.order, d && d.msg]));
  });

  /* ===== D9. hostile catalogue data is inert ===== */
  await section('hostile data', async () => {
  reset(); useCat();
  const XSS = '<img src=x onerror="window.__x=1">';
  const key = (k, v) => { const o = {}; Object.defineProperty(o, k, { value: v, enumerable: true }); return o; };      // an own "__proto__" key, as JSON.parse makes
  cat.files['fig/hx-0.json'] = JSON.stringify({
    colors: Object.assign(key('__proto__', 'Proto <b>Colour</b>'), { '1': '<svg onload=window.__x=2>', '2': { toString: 'x' }, '3': 12345 }),
    parts: Object.assign(key('__proto__', 'Proto <i>Part</i>'), { p1: 'Part "one" <script>window.__x=3</script>', p2: ['array'], p3: null }),
    figs: {
      hx001: { rb: 'fig-1/../../evil', name: 'Name ' + XSS + ' "q" \'s\' &amp;', img: 'https://evil.example/fig.png', year: '2019<script>window.__x=4</script>',
        theme: '<b onmouseover="window.__x=5">Theme</b><script>window.__x=6</script>', nsets: 1e308,
        parts: [
          ['p1', '1', 1e21, 'https://evil.example/p1.png'], ['__proto__', '__proto__', -5, '../../../evil.png'], ['"><img src=x onerror=window.__x=7>', 'constructor', 'abc', 'parts/../../x.png'],
          ['p2', '2', 2, '//evil.example/p2.png'], ['p3', '3', 1, 'javascript:alert(1)'], ['toString', 'toString', 1, 'x" onerror="window.__x=8'], ['p4', '1', 1, 12345], ['p5', '1', 1, { a: 1 }], ['p6', '1', 1, null],
          ['p7', '1', 1, 'parts/ok.png?x=1'], ['p8', '1', 1, 'parts/elements/ok.png'], ['p9', '1', 1, 'https://cdn.rebrickable.com.evil.example/x.png'],
          null, 'str', 42, {}, [], [[]], [null, null, null, null], ['p1', '1', 5, '']],
        sets: [
          ['<img src=x onerror=__x=9>', '<b>Set</b> name', '2019<i>', 1], ['javascript:alert(1)', 'JS', 2019, 1], ['javascript:alert(2)', 'JS flagged', 2019, 1, 0], ['../../evil', 'Up', 2001, 1, 0],
          ['//evil.example/x', 'Proto-relative', 2001, 1], ['75810-1"onclick="window.__x=10', 'Quote', 2019, 1e9], ['__proto__', 'Proto set', 2019, 1], ['constructor', 'Ctor set', 2019, 1], ['OK-1', 'Fine', 1e99, 2],
          ['https://evil.example/s', 'Absolute', 2019, 1, 0], null, 'str', 42, {}, [], [null], [{}, {}]] },
      hx002: 'a string', hx003: [], hx004: { parts: 'x', sets: { a: 1 }, nsets: 'many', name: 42, theme: ['t'], year: {}, rb: 123, img: ['x'] },
      hx005: { name: 'Dots', year: 2019, theme: 'T', nsets: 2, parts: [], sets: [['..', 'Dot dot', 2001, 1, 0], ['.', 'Dot', 2001, 1]] } } });
  cat.files['fig/hy-0.json'] = 'null';
  cat.files['fig/hz-0.json'] = JSON.stringify({ colors: 5, parts: [1, 2], figs: [{ hz001: { name: 'x' } }] });
  cat.files['set/n-39.json'] = JSON.stringify({ sets: Object.assign(key('__proto__', { name: 'Proto', figs: [] }), {
    '9999-1': { name: 'Set ' + XSS, year: 1e21, theme: '<script>window.__x=11</script><b>T</b>', np: 1e308, img: 'https://evil.example/s.png', bl: 'javascript:alert(1)', rb: '9999-9', nfigs: 1e12,
      figs: [['javascript:alert(1)', 'JS fig', 1, 'https://evil.example/f1.png'], ['<img src=x onerror=window.__x=12>', '<i>Italic</i> fig', 2, '../../f2.png'], ['st003"><script>window.__x=13</script>', 'Quote fig', 1, 'sets/a b.jpg'],
        ['ST004', 'Upper fig', 1e9, 'sets/ok.jpg'], ['__proto__', 'Proto fig', 1, ''], ['constructor', 'Ctor fig', 1, ''], ['a b', 'Spaced number', 1, ''], ['', '', 1, ''], ['', 'Nameless number', -3, {}],
        [null, null], null, 5, 'str', {}, [[]], [['st003'], ['x']]] },
    '9998-1': { name: 'Spaced bl', year: 2019, theme: 'T', np: 'NaN', bl: 'col 04-10', rb: '8804-10', figs: 'none', nfigs: -4 },
    '9997-1': 'a string', '9996-1': [],
    // a valid "bl" with an "rb" that is not a set number: the "rb" must never reach the page or an address
    '9995-1': { name: 'Markup rb', year: 2019, theme: 'T', np: 3, bl: 'col99-1', rb: '"><img src=x onerror=window.__x=14>', figs: [] },
    '9994-1': { name: 'Dots rb', year: 2019, theme: 'T', np: 3, bl: 'col99-2', rb: '../../evil', figs: [] },
    '9993-1': { name: 'Script rb', year: 2019, theme: 'T', np: 3, bl: 'col99-3', rb: 'javascript:alert(1)', figs: [] },
    '9992-1': { name: 'List rb', year: 2019, theme: 'T', np: 3, bl: 'col99-4', rb: ['8804-1'], figs: [] },
    '9991-1': { name: 'Long rb', year: 2019, theme: 'T', np: 3, bl: 'col99-5', rb: '1234567890123456789012345678901', figs: [] },
    '9990-1': { name: 'Address rb', year: 2019, theme: 'T', np: 3, bl: 'col99-6', rb: 'https://evil.example/s', figs: [] },
    '9989-1': { name: 'Same rb', year: 2019, theme: 'T', np: 3, bl: 'col99-7', rb: 'COL99-7', figs: [] },
    '9988-1': { name: 'Dotted but plain rb', year: 2019, theme: 'T', np: 3, bl: 'col99-8', rb: 'A..b', figs: [] } }) });
  fakeItems = [figItem('hx001', 'Hostile <u>one</u>')];
  const { page: q } = await open();
  await q.evaluate(() => { window.__clicks = 0; });
  await scan(q);
  let d = await detail(q);
  const inert = () => q.evaluate(() => { const dd = document.querySelector('#results .match .detail') || document.createElement('div'); return {
    x: typeof window.__x, bad: dd.querySelectorAll('script, b, i, u, svg[onload], [onerror], [onmouseover], [onclick], iframe, object, embed, form, style, link').length,
    img: Array.from(dd.querySelectorAll('img')).map(i => i.getAttribute('src')),
    links: Array.from(dd.querySelectorAll('a')).map(a => ({ raw: a.getAttribute('href'), proto: a.protocol, host: a.hostname, path: a.pathname, hash: a.hash, tg: a.getAttribute('target'), rel: a.getAttribute('rel') })) }; });
  const safeLinks = (links) => links.every(a => (a.raw.charAt(0) === '#' && /^#find=[a-z0-9._%-]+$/.test(a.raw) && a.tg === null) ||
    (a.proto === 'https:' && (a.host === 'rebrickable.com' || a.host === 'www.bricklink.com') && a.tg === '_blank' && a.rel === 'noopener noreferrer'));
  let s = await inert();
  ok('D hostile figure: nothing in the record runs or becomes markup', s.x === 'undefined' && s.bad === 0, JSON.stringify([s.x, s.bad]));
  ok('D hostile figure: markup in names and the theme is shown as text', d.rows['主題'] === '<b onmouseover="window.__x=5">Theme</b><script>window.__x=6</script>' && d.rows['Rebrickable 名稱'] === 'Name ' + XSS + ' "q" \'s\' &amp;' && d.parts[0].nm === 'Part "one" <script>window.__x=3</script>' && d.parts[0].sub === '<svg onload=window.__x=2>・p1・要 999 個',
    JSON.stringify([d.rows, d.parts[0]]));
  ok('D hostile figure: a year that is not a year is left out, a huge set count is capped', !('年份' in d.rows) && d.rows['套組'] === '99999 個' && d.order === '主題|套組|編號|Rebrickable 名稱', JSON.stringify([d.order, d.rows]));
  ok('D hostile figure: wrong-typed part entries are dropped, a repeated part counts once, quantities are clamped to 1…999', d.parts.length === 12 && d.parts.map(x => x.cnt).join(' ') === '0／999 0／1 0／1 0／2 0／1 0／1 0／1 0／1 0／1 0／1 0／1 0／1' && d.heads[0] === 'H3#partsHead:零件清單（已有 0／1011）',
    JSON.stringify([d.parts.length, d.parts.map(x => x.cnt), d.heads[0]]));
  ok('D hostile figure: "__proto__" as a part number is an ordinary key; names of Object\'s own members are not looked up', d.parts[1].nm === 'Proto <i>Part</i>' && d.parts[1].sub === '__proto__' && d.parts[2].sub === '"><img src=x onerror=window.__x=7>' && d.parts[5].nm === 'toString' && d.parts[5].sub === 'toString' && d.parts[3].nm === 'p2' && d.parts[3].sub === 'p2・要 2 個' && d.parts[4].sub === '12345・p3' &&
    !/function|native code|\[object/.test(JSON.stringify(d.parts)), JSON.stringify(d.parts.map(x => [x.nm, x.sub])));
  ok('D hostile figure: a picture path can only ever point below cdn.rebrickable.com/media/ - absolute addresses, "..", query strings and non-text are dropped', s.img.join() === RB + 'thumbs///evil.example/p2.png/250x250p.jpg,' + RB + 'parts/elements/ok.png' && s.img.every(u => new URL(u).origin === 'https://cdn.rebrickable.com' && new URL(u).pathname.indexOf('/media/') === 0) && d.parts.filter(x => x.ph).length === 10, JSON.stringify(s.img));
  await q.click('.detail [data-act="sets-more"]'); await q.waitForTimeout(80);
  d = await detail(q); s = await inert();
  ok('D hostile figure: every set entry with a number is listed as text', d.sets.length === 10 && d.sets.map(x => x.t).join('|') === ['<img src=x onerror=__x=9> ↗ <b>Set</b> name（在新分頁開啟 BrickLink）', 'javascript:alert(1) ↗ JS（2019）（在新分頁開啟 BrickLink）', 'javascript:alert(2) ↗ JS flagged（2019）（在新分頁開啟 BrickLink）',
    '../../evil ↗ Up（2001）（在新分頁開啟 BrickLink）', '//evil.example/x ↗ Proto-relative（2001）（在新分頁開啟 BrickLink）', '75810-1"onclick="window.__x=10 ↗ Quote（2019）・內含 999 個（在新分頁開啟 BrickLink）', '__proto__ ↗ Proto set（2019）（在新分頁開啟 BrickLink）',
    'constructor Ctor set（2019）', 'OK-1 Fine・內含 2 個', 'https://evil.example/s ↗ Absolute（2019）（在新分頁開啟 BrickLink）'].join('|') && d.sets[0].num === '<img src=x onerror=__x=9> ↗' && d.sets[5].num === '75810-1"onclick="window.__x=10 ↗', JSON.stringify(d.sets.map(x => x.t)));
  ok('D hostile figure: a row that leaves the app is one whole-row link that says, for screen readers, which site it opens; the rows that stay are in-page links', d.sets.every((x, i) => i === 7 || i === 8 ? x.sl && !x.sx && x.hid === '' && x.tg === null : x.sx && !x.sl && x.row && x.hid === '（在新分頁開啟 BrickLink）' && x.hidBox === '1x1' && x.tg === '_blank' && x.rel === 'noopener noreferrer'),
    JSON.stringify(d.sets.map(x => [x.sx, x.sl, x.row, x.hid, x.hidBox, x.tg, x.rel])));
  ok('D hostile figure: every link is an in-page look-up of a plain number, or goes to rebrickable.com / bricklink.com in a new tab', safeLinks(s.links) && s.links.length === 10 && s.x === 'undefined' && s.bad === 0, JSON.stringify(s.links));
  ok('D hostile figure: odd set numbers are percent-encoded into the BrickLink address, never used raw', d.sets[1].h === BLSET + 'javascript%3Aalert(1)' && d.sets[2].h === BLSET + 'javascript%3Aalert(2)' && d.sets[3].h === BLSET + '..%2F..%2Fevil' && d.sets[4].h === BLSET + '%2F%2Fevil.example%2Fx' && d.sets[9].h === BLSET + 'https%3A%2F%2Fevil.example%2Fs' && d.sets[5].h === BLSET + '75810-1%22onclick%3D%22window.__x%3D10',
    JSON.stringify(d.sets.map(x => x.h)));
  ok('D hostile figure: odd but harmless numbers ("__proto__", "constructor") get ordinary links to that very number', (d.sets[6].h === 'https://rebrickable.com/sets/__proto__/' || d.sets[6].h === BLSET + '__proto__') && d.sets[7].h === '#find=constructor' && d.sets[8].h === '#find=ok-1', JSON.stringify(d.sets.slice(6, 9).map(x => x.h)));
  ok('D hostile figure: an invalid Rebrickable id gives no link in the source note', d.src === null);
  // the counters still work on such a list, and the progress goes to storage intact
  await q.click('.detail [data-act="part-have"][data-i="1"]'); await q.fastClick('.detail [data-act="part-have"][data-i="2"]'); await q.waitForTimeout(80);
  d = await detail(q);
  ok('D hostile figure: counters work and are stored under plain keys', d.parts[1].cnt === '1／1' && d.parts[2].cnt === '1／1' && d.heads[0] === 'H3#partsHead:零件清單（已有 2／1011）' && await focusOf(q) === 'BUTTON[part-have:2]' &&
    await q.evaluate(() => { const b = JSON.parse(localStorage.getItem('mfs.build')); return Object.keys(b).join() === 'hx001' && Object.keys(b.hx001).length === 2 && Object.prototype.hasOwnProperty.call(b.hx001, '__proto__|__proto_') && b.hx001['"><img src=x onerror=window.__x=7>|construc'] === 1; }), await stored(q));
  // records of the wrong type
  const odd = [];
  for (const id of ['hx002', 'hx003', 'hx004', 'hy001', 'hz001']) { fakeItems = [figItem(id, 'Odd ' + id)]; await scan(q); await q.waitForTimeout(150); const x = await detail(q); odd.push(x ? (x.msg || x.order + '/' + x.parts.length + '/' + x.sets.length + '/' + (x.rows['Rebrickable 名稱'] || '') + '/' + x.help[0]) : 'none'); }
  ok('D wrong types: a record that is a string, a file that is null, a "figs" that is a list -> not in the catalogue', odd[0] === '目錄裡還沒有這一款的年份、套組和零件清單。' && odd[3] === odd[0] && odd[4] === odd[0], JSON.stringify(odd));
  ok('D wrong types: a record that is a list, or has every field of the wrong type -> just the number row, nothing thrown', odd[1] === '編號/0/0//目錄裡沒有這一款的零件和套組資料。' && odd[2] === '編號|Rebrickable 名稱/0/0/42/目錄裡沒有這一款的零件和套組資料。', JSON.stringify(odd));
  fakeItems = [figItem('hx005', 'Dots')]; await scan(q);
  s = await inert(); d = await detail(q);
  ok('D hostile figure: a set number made of dots cannot climb out of /sets/ on Rebrickable', s.links.every(a => a.host !== 'rebrickable.com' || /^\/(sets|minifigs)\/[^/]+\/$/.test(a.path)), JSON.stringify(s.links.map(a => a.raw + ' -> ' + a.host + a.path)));
  // a hostile set record
  fakeItems = [setItem('9999-1', 'Hostile set')]; await scan(q);
  d = await detail(q); s = await inert();
  ok('D hostile set: nothing in the record runs or becomes markup', s.x === 'undefined' && s.bad === 0, JSON.stringify([s.x, s.bad]));
  ok('D hostile set: markup is text; huge numbers are capped; a year that is not a year is left out', d.order === '主題|零件數|人偶|編號|Rebrickable 名稱' && d.rows['主題'] === '<script>window.__x=11</script><b>T</b>' && d.rows['零件數'] === '999,999' && d.rows['人偶'] === '9999 款' && d.rows['Rebrickable 名稱'] === 'Set ' + XSS && d.help.indexOf('另外還有 9991 款沒有列出。') >= 0,
    JSON.stringify([d.order, d.rows, d.help]));
  ok('D hostile set: a "bl" that is not a number is ignored - the recognised number is shown and copied, and there is no Rebrickable 編號 row', d.rows['編號'] === '9999-1' && d.copy.v === '9999-1' && !('Rebrickable 編號' in d.rows) && (await card(q)).id === '9999-1', JSON.stringify(d.rows));
  ok('D hostile set: the one link in its source note goes to the recognised, plain numeric number on Rebrickable', !!d.src && d.src.h === 'https://rebrickable.com/sets/9999-1/' && d.src.tg === '_blank' && d.src.rel === 'noopener noreferrer' && s.links.filter(a => a.host === 'rebrickable.com').length === 1, JSON.stringify([d.src, s.links]));
  ok('D hostile set: figures with a name are listed as text; wrong-typed entries are dropped', d.figs.map(x => x.nm).join('|') === 'JS fig|<i>Italic</i> fig|Quote fig|Upper fig|Proto fig|Ctor fig|Spaced number|Nameless number', d.figs.map(x => x.nm).join('|'));
  ok('D hostile set: only plain BrickLink numbers become look-up links, in lower case; the rest are not links', d.figs.map(x => x.link).join('|') === '|||#find=st004||#find=constructor||' && d.figs[3].sub === 'st004・999 個' && d.figs[0].sub === '沒有 BrickLink 編號' && d.figs[1].sub === '沒有 BrickLink 編號・2 個' && d.figs[7].sub === '沒有 BrickLink 編號' && safeLinks(s.links),
    JSON.stringify(d.figs.map(x => [x.link, x.sub])));
  ok('D hostile set: only the one valid picture path becomes a picture; the figure that is only a (valid) number gets the recognition service\'s picture of that number', s.img.join() === RB + 'thumbs/sets/ok.jpg/250x250p.jpg,https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/constructor/0.webp', JSON.stringify(s.img));
  const odd2 = [];
  for (const id of ['9998-1', '9997-1', '9996-1']) { fakeItems = [setItem(id, 'Odd ' + id)]; await scan(q); await q.waitForTimeout(150); const x = await detail(q); odd2.push(x ? (x.msg || x.order + '/' + x.figs.length + '/' + x.rows['編號'] + '/' + x.help[0]) : 'none'); }
  ok('D wrong types in a set: "figs" that is text, a negative count, a "bl" with a space (its "rb" is then not shown either) -> the plain rows; a record that is text -> not in the catalogue; a list -> number row only', odd2[0] === '年份|主題|編號|Rebrickable 名稱/0/9998-1/目錄裡沒有記錄這個套組有人偶。' && odd2[1] === '目錄裡還沒有這一款的年份和裡面的人偶。' && odd2[2] === '編號/0/9996-1/目錄裡沒有記錄這個套組有人偶。', JSON.stringify(odd2));
  // "rb" that is not a set number, on records whose "bl" is fine: recognised under the plain number, nothing of the "rb" may show or be linked
  const rbScan = [];
  for (const id of ['9995-1', '9994-1', '9993-1', '9992-1', '9991-1', '9990-1']) { fakeItems = [setItem(id, 'Odd rb ' + id)]; await scan(q); await q.waitForTimeout(100); const x = await detail(q), y = await inert();
    rbScan.push({ id, x: y.x, bad: y.bad, row: !!x && 'Rebrickable 編號' in x.rows, safe: safeLinks(y.links), hrefs: y.links.map(a => a.raw), text: await q.evaluate(() => document.querySelector('#results .match').textContent) }); }
  ok('D hostile "rb" on a recognised set: no Rebrickable 編號 row, nothing runs, every link is still a plain look-up or goes to rebrickable.com / bricklink.com, and no address is built from the "rb"', rbScan.length === 6 && rbScan.every(r => r.x === 'undefined' && r.bad === 0 && !r.row && r.safe &&
    r.hrefs.every(h => !/evil|javascript|onerror|%22|\.\.|8804-1|1234567890/.test(h)) && !/evil|javascript|onerror|8804-1\b|1234567890/.test(r.text)), JSON.stringify(rbScan.map(r => [r.id, r.x, r.bad, r.row, r.safe, r.hrefs])));
  // the same records through a typed look-up: "bl" must not become the number
  await q.waitForTimeout(450);
  await q.evaluate(() => { location.hash = '#find=9999-1'; }); await q.waitForFunction(() => !!document.querySelector('#results .match.typed .detail dl'), null, { timeout: 15000 });
  const ty1 = await q.evaluate(() => ({ id: document.querySelector('.match .tag.id').textContent, hash: location.hash, v: document.querySelector('.detail [data-act="copy"]').dataset.v, hrefs: Array.from(document.querySelectorAll('#results a')).map(a => a.protocol).filter((v, i, a) => a.indexOf(v) === i).join() }));
  await q.evaluate(() => { location.hash = '#find=9998-1'; }); await q.waitForFunction(() => { const t = document.querySelector('#results .match.typed .tag.id'); return !!t && t.textContent !== '9999-1' && !!document.querySelector('#results .match.typed .detail dl'); }, null, { timeout: 15000 });
  const ty2 = await q.evaluate(() => ({ id: document.querySelector('.match .tag.id').textContent, hash: location.hash, v: document.querySelector('.detail [data-act="copy"]').dataset.v }));
  ok('D hostile "bl" in a typed look-up: a javascript: text or a number with a space never becomes the number or a link', ty1.id === '9999-1' && ty1.hash === '#find=9999-1' && ty1.v === '9999-1' && /^(https:|http:)(,(https:|http:))*$/.test(ty1.hrefs) && ty2.id === '9998-1' && ty2.hash === '#find=9998-1' && ty2.v === '9998-1', JSON.stringify([ty1, ty2]));
  // the same "rb" records through a look-up by number: the card is under BrickLink's number, so only a good "rb" could give the source note a link
  const rbTyped = [];
  for (const [id, bl] of [['9995-1', 'col99-1'], ['9994-1', 'col99-2'], ['9993-1', 'col99-3'], ['9992-1', 'col99-4'], ['9991-1', 'col99-5'], ['9990-1', 'col99-6'], ['9989-1', 'col99-7'], ['9988-1', 'col99-8']]) {
    const came = await lookUp(q, id, bl, 8000), x = await detail(q), y = await inert();
    rbTyped.push({ id, came, x: y.x, bad: y.bad, order: x ? x.order : '', rb: x ? x.rows['Rebrickable 編號'] : undefined, src: x && x.src ? x.src.h : null, note: x ? x.help[x.help.length - 1] : '', safe: safeLinks(y.links), n: y.links.length, path: y.links.map(a => a.host + a.path).join() }); }
  ok('D hostile "rb" in a look-up by number: an "rb" that is markup, an address, a path, a list, too long, or the same number again gives no row and no link in the source note', rbTyped.slice(0, 7).every(r => r.came && r.x === 'undefined' && r.bad === 0 && r.order === '年份|主題|零件數|編號' && r.rb === undefined &&
    r.src === null && r.note === '年份、零件數和人偶資料來自 Rebrickable（2026-12-26 的版本），不含價格。' && r.safe && r.n === 0), JSON.stringify(rbTyped.slice(0, 7)));
  ok('D odd but plain "rb" (A..b): shown as text in its row, and its link stays below /sets/ on rebrickable.com', rbTyped[7].came && rbTyped[7].order === '年份|主題|零件數|編號|Rebrickable 編號' && rbTyped[7].rb === 'A..b' && rbTyped[7].src === 'https://rebrickable.com/sets/A..b/' && rbTyped[7].safe && rbTyped[7].n === 1 &&
    rbTyped[7].path === 'rebrickable.com/sets/A..b/' && rbTyped[7].x === 'undefined' && rbTyped[7].bad === 0, JSON.stringify(rbTyped[7]));
  s = await q.evaluate(() => ({ x: typeof window.__x, dialogs: document.querySelectorAll('dialog[open]').length }));
  ok('D hostile data: window.__x is still undefined at the end, no request went to evil.example, pictures were asked only from the allowed path', s.x === 'undefined' && !reqs.some(r => /evil\.example/.test(r.url)) && !allReq.some(r => /evil\.example$/.test(hostName(r.url))) &&
    cat.hits.filter(h => /^IMG /.test(h)).every(h => /^IMG https:\/\/cdn\.rebrickable\.com\/media\/(thumbs\/\/\/evil\.example\/p2\.png\/250x250p\.jpg|parts\/elements\/ok\.png|thumbs\/sets\/ok\.jpg\/250x250p\.jpg)$/.test(h)), JSON.stringify([s, cat.hits.filter(h => /^IMG /.test(h)), reqs.filter(r => /evil/.test(r.url))]));
  });

  /* ===== D10. 320 px wide ===== */
  await section('320 px', async () => {
  reset(); useCat();
  const LONG = 'Supercalifragilisticexpialidocious', L3 = LONG + LONG + LONG;
  cat.files['fig/wd-0.json'] = { colors: { '1': 'Trans-Neon-Orange-With-Glitter-' + LONG }, parts: { a1: 'Torso ' + L3, a2: 'Legs with a long but ordinary name, printed pattern on both sides, dark bluish gray hips' },
    figs: { wd001: { rb: 'fig-000111', name: 'Alias ' + L3, year: 2019, theme: 'Theme-' + L3, nsets: 12,
      parts: [['a1', '1', 12, 'parts/elements/a1.jpg'], ['a2', '1', 1, ''], ['ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcd', '1', 100, '']],
      sets: [['75810-1', 'The Upside Down ' + L3, 2019, 12], ['ABCDEFGHIJKLMNOPQRSTUVWXY-1234', 'Long number', 2019, 1], ['GEARGEARGEARGEARGEARGEARGE-999', 'Long gear ' + L3, 2020, 1, 0]].concat(sets11().slice(2)) } } };
  cat.files['set/n-303.json'] = { sets: { '75810-1': { name: 'The Upside Down', year: 2019, theme: 'Theme-' + L3, np: 999999, nfigs: 40,
    figs: [['st003', 'Will ' + L3, 1, 'sets/fig-006407/60531.jpg'], ['abcdefghijklmnopqrstuvwxyz0123456789abcd', 'Long number figure', 99, ''], ['', 'No number ' + L3, 2, '']] } } };
  fakeItems = [item('wd001', 'Wide Figure With A Fairly Long Recognised Name', 0.9, { category: 'A Category Name That Is Long' })];
  const { page: q } = await open({ viewport: { width: 320, height: 640 } });
  await scan(q); await twSettled(q);
  const measure = () => q.evaluate(() => { const m = document.querySelector('#results .match'), d = m.querySelector('.detail'), cr = m.getBoundingClientRect(), h = s => Array.from(d.querySelectorAll(s)).map(e => Math.round(e.getBoundingClientRect().height));
    const out = Array.from(d.querySelectorAll('*')).filter(e => !e.closest('.sr-only') && !e.closest('svg') && e.getClientRects().length).filter(e => { const r = e.getBoundingClientRect(); return r.right > cr.right + 0.5 || r.left < cr.left - 0.5; }).map(e => e.tagName + '.' + e.className);
    const named = Array.from(document.querySelectorAll('#results button, #results a')).filter(e => e.getClientRects().length).map(e => (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim());
    const ids = Array.from(document.querySelectorAll('[id]')).map(e => e.id);
    // text that runs past the block's own edge (spaces at the end of a line do not count)
    const dr = d.getBoundingClientRect(), tw = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), clipped = []; let n;
    while ((n = tw.nextNode())) { const pe = n.parentElement; if (!pe || pe.closest('.sr-only') || !n.data.trim()) continue;
      const rg = document.createRange(); rg.setStart(n, n.data.length - n.data.trimStart().length); rg.setEnd(n, n.data.trimEnd().length);
      if (Array.from(rg.getClientRects()).some(r => r.width > 0 && (r.right > dr.right + 1 || r.left < dr.left - 1))) clipped.push(n.data.trim().slice(0, 24)); }
    return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, out, cnt: h('.cnt'), cntW: Array.from(d.querySelectorAll('.cnt')).map(e => Math.round(e.getBoundingClientRect().width)), sl: h('a.sl'), sx: h('a.sx'), fr: h('a.fr'), btn: h('button'),
      unnamed: named.filter(n => !n).length, nNamed: named.length, cntNames: Array.from(d.querySelectorAll('.cnt')).map(e => e.getAttribute('aria-label')),
      heads: Array.from(m.querySelectorAll('h1,h2,h3,h4,h5,h6')).map(e => e.tagName + (e.closest('.detail') ? '*' : '')).join(' '), dup: ids.filter((v, i) => ids.indexOf(v) !== i).join(),
      imgAlt: Array.from(d.querySelectorAll('img')).every(i => i.hasAttribute('alt')), clipped }; });
  let w = await measure();
  ok('D 320: figure card with very long names does not overflow sideways, nothing sticks out of the card or is cut off', w.over <= 0 && w.out.length === 0 && w.clipped.length === 0, JSON.stringify([w.over, w.out, w.clipped]));
  ok('D 320: counters are at least 44 px tall and wide', w.cnt.length === 3 && w.cnt.every(v => v >= 44) && w.cntW.every(v => v >= 44), JSON.stringify([w.cnt, w.cntW]));
  ok('D 320: in-page set links are at least 44 px tall', w.sl.length === 7 && w.sl.every(v => v >= 44), JSON.stringify(w.sl));
  ok('D 320: a set row that leaves the app is a link at least 44 px tall too', w.sx.length === 1 && w.sx.every(v => v >= 44) && (await detail(q)).sets.filter(x => x.sx).every(x => x.row), JSON.stringify(w.sx));
  ok('D 320: every button in the block is at least 44 px tall', w.btn.length === 7 && w.btn.every(v => v >= 44), JSON.stringify(w.btn));
  ok('D 320: every button and link in the results has an accessible name; each counter\'s name is its own', w.unnamed === 0 && w.nNamed >= 20 && new Set(w.cntNames).size === w.cntNames.length, JSON.stringify([w.unnamed, w.nNamed, w.cntNames]));
  ok('D 320: the card\'s own heading is h2 and the headings inside the block are h3; no id is used twice', w.heads === 'H2 H3* H3*' && w.dup === '' && w.imgAlt, JSON.stringify([w.heads, w.dup]));
  await q.click('.detail [data-act="sets-more"]'); await q.waitForTimeout(80);
  await q.click('.detail [data-act="part-all"]'); await q.waitForTimeout(80);
  w = await measure();
  ok('D 320: still no overflow with every counter full (100／100) and all sets listed', w.over <= 0 && w.out.length === 0 && w.clipped.length === 0 && w.sl.length === 10 && w.sl.every(v => v >= 44) && w.sx.length === 2 && w.sx.every(v => v >= 44) && (await detail(q)).parts[2].cnt === '100／100', JSON.stringify([w.over, w.out, w.clipped, w.sl, w.sx]));
  await q.screenshot({ path: path.join(OUT, 'd1-figure-320.png'), fullPage: true });
  fakeItems = [setItem('75810-1', 'The Upside Down')]; await scan(q); await twSettled(q);
  w = await measure();
  ok('D 320: set card with very long figure names does not overflow, nothing sticks out or is cut off', w.over <= 0 && w.out.length === 0 && w.clipped.length === 0, JSON.stringify([w.over, w.out, w.clipped]));
  ok('D 320: figure links in a set are at least 44 px tall; headings are h2 then h3; names everywhere', w.fr.length === 2 && w.fr.every(v => v >= 44) && w.heads === 'H2 H3*' && w.unnamed === 0 && w.dup === '' && w.btn.every(v => v >= 44), JSON.stringify([w.fr, w.heads, w.unnamed, w.btn]));
  await q.screenshot({ path: path.join(OUT, 'd2-set-320.png'), fullPage: true });
  // the one-liners at 320
  cat.mode = 'fail'; fakeItems = [figItem('zq001', 'Unreadable')]; await scan(q);
  w = await measure(); const dm = await detail(q);
  ok('D 320: the failure line and its button fit, the button is 44 px tall', w.over <= 0 && w.out.length === 0 && !!dm.retry && dm.retry.h >= 44, JSON.stringify([w.over, w.out, dm.retry]));
  });

  /* ===== D11. a part with colour guesses: the note about the price links is still the last thing on the card ===== */
  await section('part with colours', async () => {
  reset(); useCat(); fakeColors = [{ id: '11', name: 'Black', score: 0.8 }, { id: '5', name: 'Red', score: 0.1 }];
  fakeItems = [item('3001', 'Brick 2 x 4', 0.9, { type: 'part', category: 'Brick', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?P=3001' }] })];
  const { page: q } = await open();
  await scan(q); await q.waitForSelector('#results .match .colors');
  const kids = await cardKids(q);
  const pos = await q.evaluate(() => { const m = document.querySelector('#results .match'), r = s => m.querySelector(s).getBoundingClientRect(); return { market: r(':scope > .market').bottom, colors: [r(':scope > .colors').top, r(':scope > .colors-note').bottom], note: r(':scope > .market-note').top, n: m.querySelectorAll('.market-note').length }; });
  ok('D part with colours: the card has the buttons, the price links, the colours with their note and - last - the note about the price links', kids === 'thumb > div > row > market > colors > note colors-note > note market-note' && pos.n === 1 &&
    pos.colors[0] >= pos.market - 0.5 && pos.note >= pos.colors[1] - 0.5, JSON.stringify([kids, pos]));
  });

  /* ===== D12. a "bl" that points at nothing, or at another record ===== */
  await section('"bl" that leads nowhere', async () => {
  reset(); useCat();
  const rec = (n, name, bl) => ({ name, year: 2011, theme: 'CMF', np: 5, bl, rb: n, figs: [['col067', 'Fig of ' + n, 1, '']] });
  cat.files['set/n-35.json'] = { sets: { '8805-3': rec('8805-3', 'Key Absent', 'col05-3'), '8805-4': rec('8805-4', 'Key Taken', 'col05-4'), '8805-5': rec('8805-5', 'File Absent', 'zzz05-5') } };
  cat.files['set/a-col.json'] = { sets: { 'col05-4': { name: 'Another Record', year: 1999, theme: 'Other', np: 99, figs: [['zz001', 'Other fig', 1, '']] } } };
  const { page: q } = await open();
  // by number: the card is shown under BrickLink's number, and nothing is on disk under that number
  const out = [];
  for (const [n, bl] of [['8805-3', 'col05-3'], ['8805-4', 'col05-4'], ['8805-5', 'zzz05-5']]) {
    cat.hits = []; await spy(q);
    const came = await lookUp(q, n, bl, 8000);
    await q.waitForTimeout(700);      // a block that fell back to the looking line would do so by now
    const d = await detail(q), c = await card(q), st = await states(q);
    out.push({ n, came, id: c ? c.id : '', msg: d ? d.msg : 'no block', no: d ? d.rows['編號'] : '', rb: d ? d.rows['Rebrickable 編號'] : '', year: d ? d.rows['年份'] : '', fig: d ? d.figs.map(x => x.nm).join() : '', hits: dataHits().join(), last: st[st.length - 1], hash: await q.evaluate(() => location.hash) });
  }
  ok('D "bl" that points at a key the files do not have, at a key that holds another record, or into a file that does not exist: a look-up by number shows that record\'s details under BrickLink\'s number - the looking line does not stay',
    out.length === 3 && out.every((o, i) => { const bl = ['col05-3', 'col05-4', 'zzz05-5'][i]; return o.came && o.id === bl && o.msg === '' && o.no === bl && o.rb === o.n && o.year === '2011' && o.fig === 'Fig of ' + o.n && o.last === bl + '|full:' + bl + ':Fig of ' + o.n && o.hash === '#find=' + bl; }), JSON.stringify(out));
  ok('D "bl" that leads nowhere: the record is kept in memory under BrickLink\'s number - the file that number would be in is not asked for', out.map(o => o.hits).join('|') === 'set/n-35.json||', JSON.stringify(out.map(o => o.hits)));
  // recognised: on a page that has read nothing yet
  const { page: p } = await open();
  const seen = [];
  for (const n of ['8805-3', '8805-5']) {
    cat.hits = []; fakeItems = [setItem(n, 'Recognised ' + n)]; await spy(p); await scan(p); await p.waitForTimeout(700);
    const d = await detail(p), st = await states(p);
    seen.push({ n, msg: d ? d.msg : 'no block', year: d ? d.rows['年份'] : '', fig: d ? d.figs.map(x => x.nm).join() : '', rb: d ? d.rows['Rebrickable 編號'] : '', st: st.join(' > '), hits: dataHits().join() });
  }
  ok('D "bl" that leads nowhere, recognised set: the card is complete when it first appears - never the looking line - and only the one file is read', seen.length === 2 && seen.every(o => o.msg === '' && o.year === '2011' && o.fig === 'Fig of ' + o.n && o.rb === o.n && !/msg:|nodetail/.test(o.st) && /\|full:[^:]+:Fig of /.test(o.st)) &&
    seen.map(o => o.hits).join('|') === 'set/n-35.json|', JSON.stringify(seen));
  });

  /* ===== D12b. a set recognised under the number BrickLink does not use, when the details come late or the result is opened from the history ===== */
  await section('alias set: late details and history', async () => {
  reset(); useCat(); cat.delay = 2500; fakeItems = [setItem('8804-10', 'Minifigure Series 4 Hazmat Guy', { category: 'Collectible Minifigures' })];
  const { page: q } = await open();
  await scan(q);
  const d1 = await detail(q), c1 = await card(q);
  const came = await q.waitForSelector('#results .detail dl', { timeout: 20000 }).then(() => true, () => false);
  await twSettled(q); await q.waitForTimeout(400);
  let d = await detail(q), c = await card(q);
  ok('D set with "bl" recognised under its other number, details arriving late: the card comes with the looking line and then has the details, with the Rebrickable number on its own row', !!d1 && d1.msg === '查詢年份和裡面的人偶…' && c1.id === '8804-10' && came && d.msg === '' &&
    d.order === '年份|主題|零件數|人偶|編號|Rebrickable 編號|Rebrickable 名稱' && d.rows['Rebrickable 編號'] === '8804-10' && d.rows['編號'] === c.id && d.copy.v === c.id && d.figs.length === 1 && dataHits().join() === 'set/n-35.json', JSON.stringify([d1 && d1.msg, c1, came, c, d.rows, dataHits()]));
  ok('D set with "bl" recognised under its other number, details arriving late: from then on the tag, the number row, the copy button and the BrickLink link use BrickLink\'s number (col04-10)', came && c.id === 'col04-10' && d.rows['編號'] === 'col04-10' && d.copy.v === 'col04-10' && c.href === BLSET + 'col04-10' &&
    await focusOf(q) !== 'body', JSON.stringify([c, d.rows, d.copy, await focusOf(q)]));
  // the same result opened from the scan history, on a page that has read nothing yet
  cat.delay = 0; await load(q, true); cat.hits = [];
  await q.click('.tabbar a[data-tab="history"]'); await q.waitForSelector('[data-act="hist-open"]');
  const row = await q.locator('[data-act="hist-open"]').first().textContent();
  await q.locator('[data-act="hist-open"]').first().click();
  const came2 = await q.waitForSelector('#results .detail dl', { timeout: 15000 }).then(() => true, () => false);
  await twSettled(q); await q.waitForTimeout(400);
  d = await detail(q); c = await card(q);
  ok('D set with "bl" recognised under its other number, opened from the scan history: the details are there, and the tag, the number row, the copy button and the BrickLink link use BrickLink\'s number (col04-10)', /Minifigure Series 4 Hazmat Guy/.test(row) && came2 && c.head === '當時的結果' && d.msg === '' &&
    c.id === 'col04-10' && d.rows['編號'] === 'col04-10' && d.copy.v === 'col04-10' && c.href === BLSET + 'col04-10' && d.rows['Rebrickable 編號'] === '8804-10' && d.figs.length === 1 && dataHits().join() === 'set/n-35.json', JSON.stringify([row, came2, c, d.rows, d.copy, dataHits()]));
  });

  /* ===== D13. the real data files: sets BrickLink files under another number ===== */
  await section('real data: alias sets', async () => {
  const rec35 = ((await getJson('data/set/n-35.json')).sets || {})['8804-10'] || {}, rec284 = ((await getJson('data/set/n-284.json')).sets || {})['71037-1'] || {};
  const fmt = n => Number(n).toLocaleString('zh-TW'), SRC = /^年份、零件數和人偶資料來自 Rebrickable ↗（\d{4}-\d{2}-\d{2} 的版本），不含價格。$/;
  ok('D real data: the files hold the two sets these checks are about (8804-10 is col04-10 on BrickLink; BrickLink\'s 71037-1 is 71037-0 on Rebrickable)', rec35.bl === 'col04-10' && rec35.rb === '8804-10' && Array.isArray(rec35.figs) && rec35.figs.length === 1 && rec35.year > 0 && rec35.np > 0 && !!rec35.theme &&
    rec284.bl === '71037-1' && rec284.rb === '71037-0' && Array.isArray(rec284.figs) && rec284.figs.length === 0 && rec284.year > 0 && !!rec284.theme && !!rec284.name, JSON.stringify([rec35, rec284]).slice(0, 500));
  reset(); fakeItems = [setItem('8804-10', 'Minifigure Series 4 Sailor', { category: 'Collectible Minifigures' })];
  const { page: q, real, files } = await openReal();
  await spy(q); await scan(q); await twSettled(q); await q.waitForTimeout(700);
  let d = await detail(q), c = await card(q), st = await states(q);
  ok('D real data: recognising 8804-10 shows the set with its details when the card first appears - year, theme, parts count and the figure inside - never the looking line, from one data file', !!d && d.msg === '' && st.length >= 1 && st.every(x => /^[a-z0-9-]+\|full:/.test(x)) &&
    d.rows['年份'] === String(rec35.year) && d.rows['主題'] === rec35.theme && d.rows['零件數'] === fmt(rec35.np) && d.rows['人偶'] === '1 款' && d.heads.join() === 'H3#figsHead:裡面的人偶（1 款）' && d.figs.length === 1 && d.figs[0].nm === rec35.figs[0][1] &&
    d.figs[0].sub === rec35.figs[0][0] && d.figs[0].link === '#find=' + rec35.figs[0][0] && files().join() === 'set/n-35.json', JSON.stringify([st, d && d.msg, d && d.rows, d && d.figs, files()]));
  ok('D real data: recognising 8804-10 shows it under BrickLink\'s number - the tag, the number row, the copy button and the BrickLink link say col04-10', !!c && c.id === 'col04-10' && d.rows['編號'] === 'col04-10' && !!d.copy && d.copy.v === 'col04-10' && c.href === BLSET + 'col04-10', JSON.stringify([c, d && d.rows, d && d.copy]));
  ok('D real data: 8804-10 is given as the Rebrickable number on a row of its own, after the number, and the source note links to the set there under it', !!d && /\|編號\|Rebrickable 編號(\||$)/.test(d.order) && d.rows['Rebrickable 編號'] === '8804-10' && SRC.test(d.help[d.help.length - 1]) &&
    !!d.src && d.src.h === 'https://rebrickable.com/sets/8804-10/' && d.src.tg === '_blank' && d.src.rel === 'noopener noreferrer', JSON.stringify([d && d.order, d && d.rows, d && d.help, d && d.src]));
  real.length = 0; fakeItems = [setItem('71037-1', 'Series 24 Random Bag', { category: 'Collectible Minifigures' })]; await spy(q); await scan(q); await twSettled(q); await q.waitForTimeout(700);
  d = await detail(q); c = await card(q); st = await states(q);
  ok('D real data: recognising 71037-1 shows the random bag BrickLink files under that number: its name, year and theme, 71037-1 as the number and in the BrickLink link, 71037-0 as the Rebrickable number and in the link of the source note', !!d && d.msg === '' && !st.some(x => /msg:|nodetail/.test(x)) &&
    c.id === '71037-1' && c.href === BLSET + '71037-1' && d.rows['編號'] === '71037-1' && d.copy.v === '71037-1' && d.rows['Rebrickable 編號'] === '71037-0' && d.rows['Rebrickable 名稱'] === rec284.name && /Random Bag/.test(rec284.name) && d.rows['年份'] === String(rec284.year) && d.rows['主題'] === rec284.theme &&
    d.order === ['年份', '主題'].concat(rec284.np > 0 ? ['零件數'] : [], ['編號', 'Rebrickable 編號', 'Rebrickable 名稱']).join('|') && d.figs.length === 0 && d.help[0] === '目錄裡沒有記錄這個套組有人偶。' && SRC.test(d.help[d.help.length - 1]) &&
    !!d.src && d.src.h === 'https://rebrickable.com/sets/71037-0/' && d.src.tg === '_blank' && d.src.rel === 'noopener noreferrer' && files().join() === 'set/n-284.json', JSON.stringify([st, c, d && d.order, d && d.rows, d && d.help, d && d.src, files()]));
  // by number, on a page that has read nothing yet: this is where the block used to stay on the looking line
  await load(q, true); real.length = 0; await spy(q);
  const came = await lookUp(q, '8804-10', 'col04-10');
  await q.waitForTimeout(700);
  d = await detail(q); c = await card(q); st = await states(q);
  const hash = await q.evaluate(() => location.hash);
  ok('D real data: looking 8804-10 up by number opens col04-10 with its details - the looking line does not stay - and reads one data file', came && !!d && d.msg === '' && c.head === '編號查詢的結果' && c.id === 'col04-10' && hash === '#find=col04-10' && st[st.length - 1] === 'col04-10|full:col04-10:' + rec35.figs[0][1] &&
    d.order === '年份|主題|零件數|人偶|編號|Rebrickable 編號' && d.rows['編號'] === 'col04-10' && d.copy.v === 'col04-10' && d.rows['Rebrickable 編號'] === '8804-10' && d.rows['年份'] === String(rec35.year) && d.rows['零件數'] === fmt(rec35.np) && d.figs.length === 1 && d.figs[0].link === '#find=' + rec35.figs[0][0] &&
    !!d.src && d.src.h === 'https://rebrickable.com/sets/8804-10/' && c.href === BLSET + 'col04-10' && files().join() === 'set/n-35.json', JSON.stringify([came, st, c, hash, d && d.msg, d && d.order, d && d.rows, files()]));
  });

  /* ===== D14. the real data files: the figures inside a set ===== */
  await section('real data: figures inside a set', async () => {
  const big = ((await getJson('data/set/a-big.json')).sets || {})['bigbox-1'] || { figs: [] }, arm = ((await getJson('data/set/n-304.json')).sets || {})['76167-1'] || { figs: [] };
  ok('D real data: the files hold the two sets these checks are about (bigbox-1 with many figures, 76167-1 with a figure that has no BrickLink number)', big.figs.length > 60 && arm.figs.length >= 3 && arm.figs.some(g => !g[0]) && arm.figs.some(g => g[0] && g[2] > 1), JSON.stringify([big.figs.length, arm.figs]));
  reset(); fakeItems = [setItem('BIGBOX-1', 'The Ultimate Battle for Chima', { category: 'Legends of Chima' })];
  const { page: q, files } = await openReal();
  await scan(q); await q.waitForSelector('#results .detail .flist', { timeout: 15000 });
  let d = await detail(q);
  const no = x => x.sub.split('・')[0], nos = d.figs.map(no), row = n => d.figs.filter(x => no(x) === n).map(x => x.sub).join(' + ');
  ok('D real data, figures in a set: every BrickLink number is on one row only, and each such row is a link to that number\'s look-up', d.figs.length === big.figs.length && new Set(nos).size === nos.length && d.figs.every(x => /^[a-z0-9]+$/.test(no(x)) && x.link === '#find=' + no(x) && !x.plain) &&
    d.heads.join() === 'H3#figsHead:裡面的人偶（' + big.figs.length + ' 款）' && files().join() === 'set/a-big.json', JSON.stringify([d.figs.length, big.figs.length, nos.filter((v, i) => nos.indexOf(v) !== i), d.heads, files()]));
  // in Rebrickable's files this set holds two figures each for loc080 (2 + 2), loc096 (1 + 1) and loc107 (1 + 1)
  ok('D real data, figures in a set: a number that stands for two of the set\'s figures is listed once with the quantities added up', row('loc080') === 'loc080・4 個' && row('loc096') === 'loc096・2 個' && row('loc107') === 'loc107・2 個', JSON.stringify([row('loc080'), row('loc096'), row('loc107')]));
  fakeItems = [setItem('76167-1', 'Iron Man Armory', { category: 'Super Heroes' })]; await scan(q); await q.waitForSelector('#results .detail .flist', { timeout: 15000 });
  d = await detail(q);
  const want = arm.figs.map(g => ({ nm: g[1], sub: (g[0] || '沒有 BrickLink 編號') + (g[2] > 1 ? '・' + g[2] + ' 個' : ''), link: g[0] ? '#find=' + g[0].toLowerCase() : null, plain: !g[0] }));
  ok('D real data, figures in a set: a figure without a BrickLink number is a plain row that says so - no link, nothing to tap; the others are links with their number and the quantity when above one',
    JSON.stringify(d.figs.map(x => ({ nm: x.nm, sub: x.sub, link: x.link, plain: x.plain }))) === JSON.stringify(want) && d.figs.filter(x => x.plain).length >= 1 && d.figs.every(x => x.h >= 44), JSON.stringify([d.figs.map(x => [x.nm, x.sub, x.link, x.plain, x.h]), want]));
  });

  /* ===== D15. after a scan the page scrolls to the result when the photo pushed it down ===== */
  await section('tall picture: the page scrolls to the result', async () => {
  for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }]) {
    const tag = vp.width + 'x' + vp.height;
    reset(); useCat(); fakeItems = [will];
    const { page: q } = await open({ viewport: vp });
    const tall = await mkPng(q, 900, 1600), flat = await mkPng(q, 1600, 300);
    // every scroll the page asks for is noted; when armed, taps on 加入收藏 follow it at the given moments (in the page, so the timing does not depend on this script)
    await q.evaluate(() => { window.__sc = []; window.__tapAt = null; const o = window.scrollTo;
      window.scrollTo = function () { const y0 = Math.round(window.scrollY); o.apply(window, arguments); const rec = { y0, y1: Math.round(window.scrollY), taps: [] }, t = performance.now(); window.__sc.push(rec);
        (window.__tapAt || []).forEach(ms => setTimeout(() => { const b = document.querySelector('#results .match [data-act="add"]'), before = b ? b.textContent : null; if (b) b.click();
          const a = document.querySelector('#results .match [data-act="add"]'); rec.taps.push({ at: Math.round(performance.now() - t), before, after: a ? a.textContent : null }); }, ms)); window.__tapAt = null; }; });
    const top = () => q.evaluate(() => { document.documentElement.scrollTop = 0; window.__sc.length = 0; });
    const scrolls = () => q.evaluate(() => window.__sc.slice());
    // 1. a flat picture: the photo area is at its smallest
    await top(); await scanPic(q, flat); await q.waitForTimeout(500);
    const g1 = await geo(q), sc1 = await scrolls();
    // 2. a tall picture
    let g2, sc2, valid = false, tries = 0;
    while (!valid && tries < 3) { tries++;
      await top(); await q.evaluate(() => { window.__tapAt = [60, 470]; });
      await scanPic(q, tall); await q.waitForTimeout(1000);
      g2 = await geo(q); sc2 = await scrolls();
      const tp = sc2.length ? sc2[0].taps : [];
      valid = tp.length === 2 && tp[0].at < 300 && tp[1].at >= 360;      // a tap that came late (a busy machine) says nothing: try again
    }
    const rule = g => Math.round(g.match + g.y) > g.tab * 0.55;      // where the card starts on the page, against 55 % of the height above the tab bar
    ok('D tall picture ' + tag + ': after the scan the page scrolls so that the row of recognition types sits at the top of the screen; the result heading and the top of the card are in the upper part, the photo is above', sc2.length === 1 && sc2[0].y0 === 0 && sc2[0].y1 === g2.y && g2.y > 100 &&
      Math.abs(g2.modes - 8) <= 1 && g2.head > g2.modes && g2.head < g2.match && g2.match < g2.tab * 0.3 && g2.stageBottom <= g2.modes && rule(g2), JSON.stringify([g2, sc2.map(x => [x.y0, x.y1])]));
    if (vp.width === 390) ok('D small picture ' + tag + ': the card already starts in the upper 55 % of the screen - nothing scrolls', g1.y === 0 && sc1.length === 0 && g1.match > 0 && g1.match <= g1.tab * 0.55 && g1.stageTop > 0 && !rule(g1), JSON.stringify([g1, sc1]));
    else ok('D small picture ' + tag + ': on this short screen even the smallest photo leaves the card below 55 % of the height, so the page scrolls here as well - to the same place', rule(g1) && sc1.length === 1 && Math.abs(g1.modes - 8) <= 1 && g1.match < g1.tab * 0.3, JSON.stringify([g1, sc1]));
    const tp = sc2.length ? sc2[0].taps : [];
    ok('D tall picture ' + tag + ': a tap in the first 350 ms after that scroll is swallowed; one after that works', valid && tp[0].before === tp[0].after && /^(加入收藏|再加 1 個)/.test(tp[0].before) && tp[1].after !== tp[1].before && /^再加 1 個（已有 \d+）$/.test(tp[1].after), JSON.stringify([tries, tp]));
    // 3. the crop screen: the page shows the photo again, and is not pulled to the result while it is up
    await q.waitForTimeout(450); await q.evaluate(() => { window.__sc.length = 0; });
    // (the taps are made inside the page: a tap through the test driver would first scroll the button into view by itself)
    const tapIn = sel => q.evaluate(s => { document.querySelector(s).click(); }, sel);
    await q.evaluate(() => { document.querySelector('.modes').scrollIntoView(); }); await tapIn('[data-act="crop"]'); await q.waitForSelector('[data-act="crop-cancel"]'); await q.waitForTimeout(450);
    const g3 = await geo(q);
    await tapIn('[data-act="crop-preset"][data-i="c"]'); await q.waitForTimeout(450);
    const g4 = await geo(q), sc4 = await scrolls(), drawn = await q.evaluate(() => getComputedStyle(document.querySelector('#cropRect')).display !== 'none' && !document.querySelector('[data-act="crop-go"]').disabled);
    await scanBy(q, () => tapIn('[data-act="crop-go"]')); await q.waitForTimeout(600);
    const g5 = await geo(q), sc5 = await scrolls();
    ok('D tall picture ' + tag + ': the crop screen brings the whole photo into view and nothing scrolls the page while cropping; the rescan of the framed part scrolls to its result', g3.stageTop >= -1 && g3.stageBottom <= g3.tab + 1 && g3.modes > g3.stageBottom && drawn && g4.y === g3.y && g4.stageTop === g3.stageTop && sc4.length === 0 &&
      sc5.length === 1 && sc5[0].y1 === g5.y && g5.y > 100 && Math.abs(g5.modes - 8) <= 1 && g5.head > g5.modes && g5.match < g5.tab * 0.3, JSON.stringify([g3, g4, drawn, sc4, g5, sc5.map(x => [x.y0, x.y1])]));
  }
  });

  /* ===== D18. a set that shares its BrickLink number with another set ("blx") ===== */
  await section('"blx": a BrickLink number shared with another set', async () => {
  reset(); useCat();
  const shared = (name, extra) => Object.assign({ name, year: 2020, theme: 'Shared Theme', np: 30, figs: [['st003', 'Will Byers', 1, '']] }, extra || {});
  const XB = '"><img src=x onerror="window.__x=28"><b>x</b>';
  // 60000-1 … 60249-1 are all in set/n-240.json
  cat.files['set/n-240.json'] = { sets: {
    '60001-1': shared('Shared Box', { blx: '60000-1' }),
    '60002-1': shared('Own Number Again', { blx: '60002-1' }),
    '60003-1': shared('Space Inside', { blx: '60000 1' }),
    '60004-1': shared('Bl And Blx', { bl: 'shr77-1', rb: '60004-1', blx: '60000-1' }),
    '60005-1': shared('Markup', { blx: XB }),
    '60006-1': shared('Address', { blx: 'x@evil.example/p?S=1#' }),
    '60007-1': shared('Capitals', { blx: '  SHR-9 ' }),
    '60008-1': shared('List', { blx: ['60000-1'] }),
    '60009-1': shared('Host Name', { blx: 'evil.example' }),
    '60010-1': shared('Slash', { blx: '60000/1' }),
    '60011-1': shared('Query', { blx: '60000-1?x=1' }),
    '60012-1': shared('Dash In Front', { blx: '-60000' }),
    '60013-1': shared('Script Address', { blx: 'javascript:alert(28)' }),
    '60014-1': shared('Own Number With A Space After It', { blx: '60014-1 ' }) } };
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  // the card as a reader gets it: the number, the rows, the BrickLink 編號 row as it is (not trimmed), and where the links go
  const seen = page => page.evaluate(() => { const m = document.querySelector('#results .match'); if (!m) return null; const d = m.querySelector('.detail');
    const dts = d ? Array.from(d.querySelectorAll('dl.dkv > dt')) : [], bx = dts.find(x => x.textContent === 'BrickLink 編號'), dd = bx ? bx.nextElementSibling : null;
    const mk = t => Array.from(m.querySelectorAll('.market a')).find(x => x.textContent.trim() === t) || null, src = d ? d.querySelector('p.help:last-child a') : null;
    const L = e => e ? { raw: e.getAttribute('href'), proto: e.protocol, host: e.hostname, path: e.pathname, search: e.search, tg: e.getAttribute('target'), rel: e.getAttribute('rel'), t: e.textContent.trim() } : null;
    return { id: m.querySelector('.tag.id').textContent, hash: location.hash, order: dts.map(x => x.textContent).join('|'), row: dd ? dd.textContent : null, rowKids: dd ? Array.from(dd.children).map(e => e.tagName + '.' + e.className).join() : '',
      rowLong: !!bx && bx.classList.contains('long') && dd.classList.contains('long'), copies: d ? Array.from(d.querySelectorAll('[data-act="copy"]')).map(b => b.dataset.v).join() : '',
      bl: L(m.querySelector(':scope > .row > a')), price: L(mk('BrickLink 成交價 ↗')), shop: (mk('蝦皮 ↗') || { getAttribute: () => '' }).getAttribute('href'), src: src ? src.getAttribute('href') : null,
      x: typeof window.__x, bad: (d || m).querySelectorAll('script, b, i, u, img[src="x"], [onerror], [onclick], iframe, object, embed, form, style, link').length,
      hosts: Array.from(m.querySelectorAll('a[href]')).filter(e => e.getAttribute('href').charAt(0) !== '#').map(e => e.protocol + '//' + e.hostname).filter((v, i, l) => l.indexOf(v) === i).sort().join(' ') }; });
  const HOSTS = 'https://biggo.com.tw https://rebrickable.com https://shopee.tw https://tw.bid.yahoo.com https://www.bricklink.com https://www.ruten.com.tw';
  const { page: q } = await open();
  const typed = {};
  for (const [n, shown] of [['60001-1', '60001-1'], ['60002-1', '60002-1'], ['60003-1', '60003-1'], ['60004-1', 'shr77-1'], ['60005-1', '60005-1'], ['60006-1', '60006-1'], ['60007-1', '60007-1'], ['60008-1', '60008-1'], ['60009-1', '60009-1'],
    ['60010-1', '60010-1'], ['60011-1', '60011-1'], ['60012-1', '60012-1'], ['60013-1', '60013-1'], ['60014-1', '60014-1']]) {
    const came = await lookUp(q, n, shown, 8000); await twSettled(q).catch(() => {});
    typed[n] = Object.assign({ came }, await seen(q) || {}); }
  const asked = tw.hits.map(h => qOf(h.url));
  let t = typed['60001-1'];
  ok('D "blx", look-up by number: the card keeps the set\'s own number (tag, address, number row, copy button, shop link, price query); right after the number a row BrickLink 編號 gives the shared number with （和別的套組共用）, as plain text on a line of its own',
    t.came && t.id === '60001-1' && t.hash === '#find=60001-1' && t.order === '年份|主題|零件數|人偶|編號|BrickLink 編號' && t.row === '60000-1（和別的套組共用）' && t.rowKids === 'SPAN.mono' && t.rowLong && t.copies === '60001-1' &&
    t.shop === 'https://shopee.tw/search?keyword=LEGO%2060001' && asked.filter(a => a === 'LEGO 60001').length === 1 && asked.indexOf('LEGO 60000') < 0, JSON.stringify([t, asked]));
  ok('D "blx", look-up by number: 到 BrickLink 看 and BrickLink 成交價 go to the shared number on www.bricklink.com in a new tab; the source note still links to the set\'s own number on Rebrickable',
    !!t.bl && t.bl.t === '到 BrickLink 看 ↗' && t.bl.raw === BLSET + '60000-1' && t.bl.tg === '_blank' && t.bl.rel === 'noopener noreferrer' && !!t.price && t.price.raw === BLSET + '60000-1#T=P' && t.price.tg === '_blank' && t.price.rel === 'noopener noreferrer' &&
    t.src === 'https://rebrickable.com/sets/60001-1/' && t.hosts === HOSTS, JSON.stringify([t.bl, t.price, t.src, t.hosts]));
  const plain = n => { const v = typed[n]; return v.came && v.id === n && v.hash === '#find=' + n && v.order === '年份|主題|零件數|人偶|編號' && v.row === null && v.copies === n && !!v.bl && v.bl.raw === BLSET + n && !!v.price && v.price.raw === BLSET + n + '#T=P' && v.hosts === HOSTS; };
  ok('D "blx" equal to the record\'s own number (also with a space after it): ignored - no BrickLink 編號 row, and the links use the own number', plain('60002-1') && plain('60014-1'), JSON.stringify([typed['60002-1'], typed['60014-1']]));
  ok('D "blx" with junk characters (a space inside, a slash, a query, a dash in front) or of the wrong type (a list): ignored - no row, and the links use the own number', ['60003-1', '60010-1', '60011-1', '60012-1', '60008-1'].every(plain),
    JSON.stringify(['60003-1', '60010-1', '60011-1', '60012-1', '60008-1'].map(n => [n, plain(n), typed[n].row, typed[n].bl && typed[n].bl.raw])));
  t = typed['60004-1'];
  ok('D "blx" next to a valid "bl": ignored - the card is under bl\'s number with the Rebrickable 編號 row, there is no BrickLink 編號 row, and the links use bl\'s number', t.came && t.id === 'shr77-1' && t.hash === '#find=shr77-1' && t.order === '年份|主題|零件數|人偶|編號|Rebrickable 編號' &&
    t.row === null && t.copies === 'shr77-1' && !!t.bl && t.bl.raw === BLSET + 'shr77-1' && !!t.price && t.price.raw === BLSET + 'shr77-1#T=P', JSON.stringify(t));
  ok('D hostile "blx" (markup, an address with @ and a path, javascript:): nothing runs or becomes markup, no row appears, and the card\'s links stay on the usual hosts with BrickLink under the set\'s own number',
    ['60005-1', '60006-1', '60013-1'].every(n => plain(n) && typed[n].x === 'undefined' && typed[n].bad === 0 && typed[n].bl.proto === 'https:' && typed[n].bl.host === 'www.bricklink.com' && typed[n].price.host === 'www.bricklink.com'),
    JSON.stringify(['60005-1', '60006-1', '60013-1'].map(n => [n, typed[n].x, typed[n].bad, typed[n].row, typed[n].bl, typed[n].hosts])));
  const t7 = typed['60007-1'], t9 = typed['60009-1'];
  ok('D "blx" in capitals with spaces around it, or shaped like a host name: a plain key, shown in lower case as text; the link is still https://www.bricklink.com/…?S=<that text>', t7.came && t7.id === '60007-1' && t7.row === 'shr-9（和別的套組共用）' && t7.bl.raw === BLSET + 'shr-9' && t7.price.raw === BLSET + 'shr-9#T=P' &&
    t9.came && t9.id === '60009-1' && t9.row === 'evil.example（和別的套組共用）' && t9.rowKids === 'SPAN.mono' && t9.bl.raw === BLSET + 'evil.example' && t9.bl.proto === 'https:' && t9.bl.host === 'www.bricklink.com' && t9.bl.path === '/v2/catalog/catalogitem.page' &&
    t9.bl.search === '?S=evil.example' && t9.price.host === 'www.bricklink.com' && t9.hosts === HOSTS && t9.x === 'undefined' && t9.bad === 0 && !allReq.some(r => /evil\.example$/.test(hostName(r.url))), JSON.stringify([t7.row, t7.bl, t9.row, t9.bl, t9.hosts]));
  // recognised from a photo, on a page that has read nothing yet
  fakeItems = [setItem('60001-1', 'Shared Box Recognised')];
  const { page: p } = await open();
  cat.hits = []; await spy(p); await scan(p); await twSettled(p).catch(() => {}); await p.waitForTimeout(300);
  const r = await seen(p), st = await states(p);
  ok('D "blx", recognised from a photo: the card keeps the recognised number and the link the recognition service gave, and has the BrickLink 編號 row (before Rebrickable 名稱) when it first appears; one data file is read', !!r && r.id === '60001-1' &&
    r.order === '年份|主題|零件數|人偶|編號|BrickLink 編號|Rebrickable 名稱' && r.row === '60000-1（和別的套組共用）' && r.rowKids === 'SPAN.mono' && r.copies === '60001-1' && !!r.bl && r.bl.raw === BLSET + '60001-1' && r.bl.t === '到 BrickLink 看 ↗' &&
    st.join(' > ') === '60001-1|full:60001-1:Will Byers' && dataHits().join() === 'set/n-240.json', JSON.stringify([r, st, dataHits()]));
  });

  /* ===== D19. a set recognised under the number BrickLink does not use, when BrickLink's number is an ordinary one: the price query follows ===== */
  await section('alias set: the price query follows BrickLink\'s number', async () => {
  reset(); useCat();
  // 11111-1 is in set/n-44.json; nothing is on disk under 22222-1
  cat.files['set/n-44.json'] = { sets: { '11111-1': { name: 'Alias Box', year: 2015, theme: 'City', np: 100, bl: '22222-1', rb: '11111-1', figs: [['st003', 'Will Byers', 1, '']] } } };
  let twN = 0;
  const twRow = (title, price) => { twN++; return { nindex: 'tw_bid_shopee', oid: 'd' + twN, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false, title, affurl: '/r/?i=tw_bid_shopee&id=' + twN + '&rs=1.abc', image: '',
    currency: 'TWD', price, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + twN, username: 'seller' + twN } }; };
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  tw.body = u => { const q = qOf(u), list = q === 'LEGO 22222' ? [twRow('LEGO 樂高 22222 Alias Box 全新', 900), twRow('LEGO 樂高 22222 Alias Box 二手', 950)] : q === 'LEGO 11111' ? [twRow('LEGO 樂高 11111 Other Number 全新', 111)] : [];
    return { result: true, total: list.length, is_suggest_query: false, q_suggest: '', list }; };
  const asked = () => tw.hits.map(h => qOf(h.url));
  const links = page => page.evaluate(() => { const m = document.querySelector('#results .match'); if (!m) return null; const mk = t => { const a = Array.from(m.querySelectorAll('.market a')).find(x => x.textContent.trim() === t); return a ? a.getAttribute('href') : null; }, r = m.querySelector('.twrow');
    return { price: mk('BrickLink 成交價 ↗'), shopee: mk('蝦皮 ↗'), biggo: mk('BigGo 比價 ↗'), tw: r ? r.textContent.replace(/\s+/g, ' ').trim() : null }; });
  const BL_ROW = 'NT$900～950台灣賣場開價・2 筆在賣，筆數少僅供參考看開價';      // what the price row says once BigGo has answered for 22222
  const under = (c, d, l) => !!c && !!d && !!l && c.id === '22222-1' && c.href === BLSET + '22222-1' && c.link === '到 BrickLink 看 ↗' && d.rows['編號'] === '22222-1' && !!d.copy && d.copy.v === '22222-1' && d.copy.name === '複製編號 22222-1' && d.rows['Rebrickable 編號'] === '11111-1' &&
    l.price === BLSET + '22222-1#T=P' && l.shopee === 'https://shopee.tw/search?keyword=LEGO%2022222' && l.biggo === 'https://biggo.com.tw/s/LEGO%2022222/';
  fakeItems = [setItem('11111-1', 'Alias Box Recognised', { category: 'City' })];
  const { page: q } = await open();
  await spy(q); await scan(q); await twSettled(q).catch(() => {}); await q.waitForTimeout(400);
  let d = await detail(q), c = await card(q), l = await links(q), st = await states(q);
  ok('D alias set with an ordinary BrickLink number, recognised from a photo: the tag, the number row, the copy button, 到 BrickLink 看, BrickLink 成交價 and the shop links all use BrickLink\'s number (22222-1); 11111-1 is the Rebrickable 編號; the card is complete under that number when it first appears',
    under(c, d, l) && c.head === '最可能的結果' && st.join(' > ') === '22222-1|full:22222-1:Will Byers' && d.order === '年份|主題|零件數|人偶|編號|Rebrickable 編號|Rebrickable 名稱', JSON.stringify([c, d && d.rows, d && d.copy, l, st]));
  ok('D alias set recognised from a photo: BigGo is asked once, for BrickLink\'s number, and the price row shows that answer; the data file is read once', asked().join() === 'LEGO 22222' && !!l && l.tw === BL_ROW && dataHits().join() === 'set/n-44.json', JSON.stringify([asked(), l && l.tw, dataHits()]));
  // the same result opened from the scan history on this page: everything is in memory
  cat.hits = []; tw.hits = [];
  await q.click('.tabbar a[data-tab="history"]'); await q.waitForSelector('[data-act="hist-open"]');
  const row1 = await q.locator('[data-act="hist-open"]').first().textContent();
  await spy(q);
  await q.locator('[data-act="hist-open"]').first().click(); await q.waitForSelector('#results .match'); await q.waitForTimeout(500);
  d = await detail(q); c = await card(q); l = await links(q); st = await states(q);
  ok('D alias set opened from the scan history on the same page: the card is under BrickLink\'s number with its price from the start, and nothing is asked again - no data file, no price query', /Alias Box Recognised11111-1/.test(row1) && under(c, d, l) && c.head === '當時的結果' &&
    st.join(' > ') === '22222-1|full:22222-1:Will Byers' && l.tw === BL_ROW && dataHits().length === 0 && asked().length === 0, JSON.stringify([row1, c, d && d.rows, l, st, dataHits(), asked()]));
  // ... and after a reload, when the page has read nothing yet
  await load(q, true); cat.hits = []; tw.hits = [];
  await q.click('.tabbar a[data-tab="history"]'); await q.waitForSelector('[data-act="hist-open"]');
  await q.locator('[data-act="hist-open"]').first().click();
  const came2 = await q.waitForSelector('#results .detail dl', { timeout: 15000 }).then(() => true, () => false);
  await q.waitForFunction(t => { const r = document.querySelector('#results .twrow'); return !!r && r.textContent.replace(/\s+/g, ' ').trim() === t; }, BL_ROW, { timeout: 8000 }).catch(() => {}); await q.waitForTimeout(400);
  d = await detail(q); c = await card(q); l = await links(q);
  let a = asked();
  ok('D alias set opened from the scan history after a reload: the card ends up under BrickLink\'s number with the price for that number; the data file is read once, BrickLink\'s number is asked for once and last, and no price query is sent twice', came2 && under(c, d, l) && c.head === '當時的結果' && l.tw === BL_ROW &&
    dataHits().join() === 'set/n-44.json' && a.filter(x => x === 'LEGO 22222').length === 1 && a[a.length - 1] === 'LEGO 22222' && new Set(a).size === a.length && a.every(x => x === 'LEGO 22222' || x === 'LEGO 11111'), JSON.stringify([came2, c, d && d.rows, l, dataHits(), a]));
  // recognised when the data file is slow: the card is first drawn under the recognised number, and its price was asked for under that number
  const { page: p } = await open();
  cat.hits = []; tw.hits = []; cat.delay = 2500;
  await scan(p);
  const c1 = await card(p), d1 = await detail(p);
  const came3 = await p.waitForSelector('#results .detail dl', { timeout: 20000 }).then(() => true, () => false);
  await p.waitForFunction(t => { const r = document.querySelector('#results .twrow'); return !!r && r.textContent.replace(/\s+/g, ' ').trim() === t; }, BL_ROW, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(400);
  d = await detail(p); c = await card(p); l = await links(p); a = asked();
  ok('D alias set, details arriving late: the card comes under the recognised number with the looking line; when the details arrive it changes to BrickLink\'s number and the price is asked again under that number - once - and the row ends with that answer',
    !!c1 && c1.id === '11111-1' && !!d1 && d1.msg === '查詢年份和裡面的人偶…' && came3 && under(c, d, l) && l.tw === BL_ROW && a.join() === 'LEGO 11111,LEGO 22222' && dataHits().join() === 'set/n-44.json', JSON.stringify([c1, d1 && d1.msg, came3, c, d && d.rows, l, a, dataHits()]));
  });

  /* ===== D20. data/meta.json still on its way when the recognition answer comes, but back within the 1.5 s the card waits for the details ===== */
  await section('meta.json and the data file each 1 s late', async () => {
  // data/meta.json is held back until the test lets it go, "metaMs" after the recognition service was asked; the data file then takes "fileMs" from the moment it is asked for.
  // Every state the card goes through is noted in the page: number | what the details block is | label of the BrickLink button, with where the things above the block are and where focus is
  const lateMeta = async (metaMs, fileMs) => {
    reset(); useCat(); cat.delay = fileMs; fakeItems = [will];
    const { ctx, page: q } = await open(null, true);
    let letGo; const gate = new Promise(res => { letGo = res; });
    let sentAt = 0;
    await ctx.route('**/data/meta.json', async route => { cat.hits.push('meta.json'); await gate; await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(cat.meta) }).catch(() => {}); sentAt = Date.now(); });
    await openScan(q);
    await q.evaluate(() => { window.__paint = []; const box = document.querySelector('#results');
      const snap = () => { const m = box.querySelector('.match'); if (!m) return; const d = m.querySelector(':scope > .detail'), a = m.querySelector(':scope > .row > a'), y = e => Math.round((e.getBoundingClientRect().top + window.scrollY) * 2) / 2, f = document.activeElement;
        const s = m.querySelector('.tag.id').textContent + '|' + (!d ? 'no block' : d.querySelector('.dmsg') ? d.textContent.trim() : d.querySelector('dl') ? 'details' : '?') + '|' + (a ? a.textContent.trim() : 'no link');
        const pos = Array.from(m.querySelectorAll(':scope > .row > *, .twrow, .market a')).map(e => (e.dataset.act || (e.tagName === 'A' ? e.textContent.trim() : e.className)) + '@' + y(e)).concat('detail@' + (d ? y(d) : 'none')).join(' ');
        const last = window.__paint[window.__paint.length - 1];
        if (last && last.s === s) last.pos = pos; else window.__paint.push({ s, pos, t: Math.round(performance.now()), busy: document.querySelector('#stage').classList.contains('busy'), focus: f && f !== document.body ? f.tagName + (f.id ? '#' + f.id : '') : 'body' }); };
      new MutationObserver(snap).observe(box, { childList: true, subtree: true }); });
    await q.locator('[data-act="pick"]').first().focus();
    const n0 = reqs.length, t0 = Date.now();
    await pick(q);
    while (reqs.length === n0 && Date.now() - t0 < 8000) await q.waitForTimeout(20);
    const seenAt = Date.now();
    setTimeout(letGo, metaMs);
    const drawn = await q.waitForSelector('#results .match', { timeout: 15000 }).then(() => true, () => false);
    const came = await q.waitForSelector('#results .detail dl', { timeout: 15000 }).then(() => true, () => false);
    await twSettled(q).catch(() => {}); await idle(q); await q.waitForTimeout(300);
    return { drawn, came, lag: sentAt ? sentAt - seenAt - metaMs : -1, paint: await q.evaluate(() => window.__paint), posEnd: await above(q), focusEnd: await focusOf(q), c: await card(q), d: await detail(q), hits: cat.hits.filter(h => !/^IMG /.test(h)).join() };
  };
  // the test itself can be late on a busy machine: when meta.json went out more than 250 ms after it should have, the case is run again (three times at most)
  const steady = async (metaMs, fileMs) => { let r; for (let i = 1; i <= 3; i++) { r = await lateMeta(metaMs, fileMs); r.tries = i; if (r.lag >= 0 && r.lag <= 250) break; } return r; };
  const LOOK = 'st003|查詢年份、套組和零件清單…|到 BrickLink 看 ↗', FULL = 'st003|details|到 BrickLink 看 ↗';
  // 1 s and 1 s: the 1.5 s the page waits before drawing the card end between the two
  let r = await steady(1000, 1000), first = r.paint[0] || { s: 'nothing drawn', pos: '' };
  ok('D meta.json 1 s late, the data file 1 s after it: the card is first drawn with the details block (the looking line) and the button 到 BrickLink 看 ↗ - never without the block or with 看詳細資料', r.drawn && first.s === LOOK && r.paint.every(x => !/no block|看詳細資料/.test(x.s)),
    JSON.stringify([r.drawn, r.paint.map(x => [x.t, x.s, x.focus, x.busy]), 'meta.json sent ' + r.lag + ' ms late, run ' + r.tries]));
  ok('D meta.json 1 s late, the data file 1 s after it: then the details replace the line; nothing above the block moves, focus ends on the result heading, and each file was asked for once', r.came && r.paint.map(x => x.s).join(' > ') === LOOK + ' > ' + FULL &&
    /detail@\d/.test(first.pos) && first.pos === r.posEnd && r.paint[r.paint.length - 1].pos === r.posEnd && r.focusEnd === 'H2#resHead' && r.c.link === '到 BrickLink 看 ↗' && r.d.order === '年份|主題|套組|編號' && r.d.parts.length === 4 &&
    r.hits === 'meta.json,fig/st-0.json', JSON.stringify([r.came, r.paint.map(x => x.s), first.pos, r.posEnd, r.focusEnd, r.hits]));
  // both back well within the 1.5 s: there is nothing to wait for any more when the card is drawn
  r = await steady(400, 300); first = r.paint[0] || { s: 'nothing drawn', pos: '', focus: '', busy: null };
  ok('D meta.json 0.4 s late, the data file 0.3 s after it - both back well within the 1.5 s the card waits for them: the card is complete the first time it shows (the looking line never appears), drawn when the recognition is over, with focus on the result heading',
    r.drawn && r.came && r.paint.map(x => x.s).join(' > ') === FULL && first.focus === 'H2#resHead' && first.busy === false && r.focusEnd === 'H2#resHead' && r.hits === 'meta.json,fig/st-0.json', JSON.stringify([r.drawn, r.came, r.paint.map(x => [x.t, x.s, x.focus, x.busy]), r.focusEnd, r.hits, 'meta.json sent ' + r.lag + ' ms late, run ' + r.tries]));
  });

  /* ===== D21. data/meta.json that fails at once (not a time-out): a look-up asks for it one more time ===== */
  await section('meta.json that fails at once', async () => {
  reset(); useCat();
  const ERR = '這次沒查成功讀不到目錄檔（data/meta.json）：可能是網路不穩，也可能是這個網站沒有附目錄資料。再試一次';
  const box = page => page.evaluate(() => { const e = document.querySelector('#results .errbox'), m = document.querySelector('#results .match'), r = e && e.querySelector('[data-act="find-retry"]');
    return { err: e ? e.textContent.replace(/\s+/g, ' ').trim() : '', retry: r ? r.textContent : '', id: m ? m.querySelector('.tag.id').textContent : '', dl: !!document.querySelector('#results .match.typed .detail dl'), hash: location.hash }; });
  // the first request fails, the second one is answered: the number opened by address is found
  const { ctx: c1, page: a } = await open(null, true);
  const asked1 = [];
  await c1.route('**/data/meta.json', route => { asked1.push(Date.now()); if (asked1.length === 1) return route.abort('failed'); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(cat.meta) }); });
  await a.goto(URL0 + '#find=st003');
  const came = await a.waitForSelector('#results .match.typed .detail dl', { timeout: 10000 }).then(() => true, () => false);
  await a.waitForTimeout(300);
  const s1 = await box(a);
  ok('D data/meta.json that fails at once, number opened by address: the look-up asks for the file one more time, and when that answer comes the number is found - two requests in all', came && s1.id === 'st003' && s1.dl && s1.err === '' && asked1.length === 2 && dataHits().join() === 'fig/st-0.json',
    JSON.stringify([came, s1, asked1.length, dataHits()]));
  // every request fails: it gives up after the second one, at once
  const { ctx: c2, page: b } = await open(null, true);
  const asked2 = [];
  await c2.route('**/data/meta.json', route => { asked2.push(Date.now()); return route.abort('failed'); });
  const t0 = Date.now();
  await b.goto(URL0 + '#find=st003');
  const gaveUp = await b.waitForSelector('#results .errbox', { timeout: 10000 }).then(() => true, () => false), took = Date.now() - t0;
  await b.waitForTimeout(1500);      // a third request would have gone out by now
  const s2 = await box(b);
  ok('D data/meta.json that fails at once, every time: the look-up asks once more and then says the catalogue could not be read, with 再試一次 - without waiting for a time-out, and without a third request', gaveUp && s2.err === ERR && s2.retry === '再試一次' && s2.id === '' &&
    asked2.length === 2 && took < 6000, JSON.stringify([gaveUp, s2, asked2.length, took]));
  });

  /* ===== D22. the edit window of a collection row: 看完整資料 ===== */
  await section('edit window: 看完整資料', async () => {
  reset(); useCat();
  // "col02" can be read two ways: the set col02-1, or (a zero short) the figure col002. The catalogue has both
  cat.files['fig/col-0.json'] = { colors: {}, parts: {}, figs: { col002: { rb: 'fig-000202', name: 'Skater (the figure col002)', year: 2010, theme: 'Collectible Minifigures', nsets: 0, parts: [], sets: [] } } };
  cat.files['set/a-col.json'] = { sets: { 'col02-1': { name: 'Series 2 Random Bag (the set col02-1)', year: 2010, theme: 'Collectible Minifigures', np: 8, figs: [] } } };
  const T0 = 1700000000000;
  const row = (id, type, name, n) => ({ id, type, name, category: 'Test', qty: 1, cond: 'U', price: null, note: '', addedAt: T0 + n * 1000, updatedAt: T0 + n * 1000 });
  const rows0 = [row('col02', 'set', 'Series 2 bag', 5), row('st003', 'fig', 'Will Byers', 4), row('st004', 'fig', 'Mike Wheeler', 3), row('st005', 'fig', 'Eight Sets', 2)];
  const seed = async page => { await page.evaluate(rows => localStorage.setItem('mfs.collection', JSON.stringify(rows)), rows0); };
  const openEd = async (page, key) => { await page.click('#colList [data-act="edit"][data-key="' + key + '"]'); await page.waitForSelector('#dlgItem[open]'); };
  const button = page => page.waitForSelector('#iInfo [data-act="info-row"]', { timeout: 8000 }).then(() => true, () => false);
  const slot = page => page.evaluate(() => { const e = document.querySelector('#iInfo'), b = e.querySelector('[data-act="info-row"]'); return { shown: e.getClientRects().length > 0, text: e.textContent.trim(), btn: !!b, id: b ? b.getAttribute('data-id') : null, h: b ? Math.round(b.getBoundingClientRect().height) : 0 }; });
  const state = page => page.evaluate(() => { const e = document.querySelector('#itemErr'), a = document.activeElement, m = document.querySelector('#results .match'), t = document.querySelector('#toast'), col = JSON.parse(localStorage.getItem('mfs.collection')) || [];
    return { hash: location.hash, open: document.querySelector('#dlgItem').open, err: e.hidden ? null : e.textContent, view: ['scan', 'search', 'collection', 'stats', 'history'].filter(v => !document.querySelector('#view-' + v).hidden).join(),
      ids: col.map(r => r.type + ':' + r.id).join(), notes: col.filter(r => r.note).map(r => r.id + '=' + r.note).join(), cards: Array.from(document.querySelectorAll('#colList [data-act="edit"]')).map(b => b.dataset.key).join(),
      focus: a && a !== document.body ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset.act ? '[' + a.dataset.act + (a.dataset.key ? ' ' + a.dataset.key : '') + ']' : '') : 'body',
      card: m ? [m.querySelector('.tag.id').textContent, m.querySelector('h2').textContent, m.querySelectorAll('.meta .tag')[1].textContent, m.classList.contains('typed') ? 'typed' : 'scanned'].join('|') : null,
      toast: t.classList.contains('on') ? document.querySelector('#toastMsg').textContent : null }; });
  const typedCard = page => page.waitForSelector('#results .match.typed .detail', { timeout: 8000 }).then(() => true, () => false);
  const backToCol = async page => { await page.goBack(); await page.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden, null, { timeout: 8000 }).catch(() => {}); await page.waitForTimeout(250); };
  // back to the list, whatever the last step did: from the look-up with Back; a window that stayed open is closed
  const leave = async (page, st) => { if (st.open) { await page.click('#dlgItem [data-act="close-dlg"]'); await page.waitForFunction(() => !document.querySelector('#dlgItem').open); await page.waitForTimeout(400); }
    else if (/^#find=/.test(st.hash)) await backToCol(page); };
  const ALL = 'set:col02,fig:st003,fig:st004,fig:st005';
  const { ctx, page: q } = await open();
  await seed(q);
  await q.goto(URL0 + '#collection'); await load(q, true); await q.waitForSelector('#colList [data-act="edit"]');

  // --- 7: the button carries the number the catalogue found for the row
  await openEd(q, 'set:col02');
  const b1 = await button(q), sl1 = await slot(q);
  ok('D edit window: the 看完整資料 button carries the number found in the catalogue - a row of type 套組 saved as "col02" gets data-id col02-1', b1 && sl1.shown && sl1.btn && sl1.id === 'col02-1' && sl1.text === '看完整資料與開價' && sl1.h >= 44, JSON.stringify([b1, sl1]));
  await q.click('#iInfo [data-act="info-row"]'); const came1 = await typedCard(q); await q.waitForTimeout(300);
  let s = await state(q);
  ok('D edit window: 看完整資料 on the 套組 row "col02" opens #find=col02-1 - the set, not the figure col002; the row is untouched', came1 && s.hash === '#find=col02-1' && s.card === 'col02-1|Series 2 Random Bag (the set col02-1)|套組|typed' && !s.open && s.view === 'scan' && s.ids === ALL &&
    dataHits().join() === 'set/a-col.json', JSON.stringify([came1, s, dataHits()]));
  await backToCol(q);
  s = await state(q);
  ok('D edit window: after the look-up, Back returns to the collection with focus on that row\'s button', came1 && s.hash === '#collection' && s.view === 'collection' && s.focus === 'BUTTON[edit set:col02]' && !s.open, JSON.stringify(s));

  // --- 6: 單價 with text that is not a number
  await openEd(q, 'fig:st003');
  const b2 = await button(q), sl2 = await slot(q);
  await q.waitForTimeout(450);
  await q.focus('#iPrice'); await q.keyboard.type('1e');
  const typed = await q.evaluate(() => { const e = document.querySelector('#iPrice'); return { v: e.value, bad: e.validity.badInput }; });
  await q.fastClick('#iInfo [data-act="info-row"]'); await q.waitForTimeout(600);
  s = await state(q);
  ok('D edit window, 單價 with "1e" typed (the browser reports an empty value, validity.badInput): 看完整資料 does not leave the window - it says 單價請填 0 以上的數字，或留空。 and nothing is saved', b2 && typed.v === '' && typed.bad === true && s.open &&
    s.err === '單價請填 0 以上的數字，或留空。' && s.hash === '#collection' && s.view === 'collection' && s.ids === ALL && s.toast === null, JSON.stringify([b2, sl2, typed, s]));
  // back to the list for the next step (if the window was left after all, the page is on the look-up now)
  if (s.open) { await q.fill('#iPrice', ''); await q.click('#dlgItem [data-act="close-dlg"]'); await q.waitForFunction(() => !document.querySelector('#dlgItem').open); }
  else { await q.evaluate(() => { location.hash = '#collection'; }); await q.waitForFunction(() => !document.querySelector('#view-collection').hidden); }
  await q.waitForTimeout(400);

  // --- 7: the row is removed in another tab while the window is open
  const other = await ctx.newPage(); watch(other);
  other.on('request', r => allReq.push({ url: r.url(), type: r.resourceType(), referer: r.headers()['referer'] || '' }));
  await load(other);
  const dropRow = async id => { await other.evaluate(id => { const rows = JSON.parse(localStorage.getItem('mfs.collection')) || []; localStorage.setItem('mfs.collection', JSON.stringify(rows.filter(r => r.id !== id))); }, id);
    return q.waitForFunction(k => !Array.from(document.querySelectorAll('#colList [data-act="edit"]')).some(b => b.dataset.key === k), 'fig:' + id, { timeout: 8000 }).then(() => true, () => false); };
  // window left as it was
  await openEd(q, 'fig:st004'); const b3 = await button(q);
  const gone3 = await dropRow('st004');
  const mid3 = await state(q);
  await q.click('#iInfo [data-act="info-row"]'); const came3 = await typedCard(q); await q.waitForTimeout(300);
  s = await state(q);
  ok('D edit window, row removed in another tab, nothing changed in the window: 看完整資料 opens the look-up of that number, and the row is not added again', b3 && gone3 && mid3.open && mid3.ids === 'set:col02,fig:st003,fig:st005' && came3 && s.hash === '#find=st004' &&
    s.card === 'st004|Mike Wheeler, Blue Jacket|人偶|typed' && !s.open && s.view === 'scan' && s.ids === 'set:col02,fig:st003,fig:st005' && s.toast === null, JSON.stringify([b3, gone3, mid3, came3, s]));
  await leave(q, s);
  // window with something changed in it
  await openEd(q, 'fig:st005'); const b4 = await button(q);
  const gone4 = await dropRow('st005');
  await q.fill('#iNote', '盒損');
  await q.click('#iInfo [data-act="info-row"]'); const came4 = await typedCard(q); await q.waitForTimeout(300);
  s = await state(q);
  ok('D edit window, row removed in another tab, something changed in the window: 看完整資料 saves what was typed - the row is back, with the note - and opens the look-up', b4 && gone4 && came4 && s.hash === '#find=st005' && s.card === 'st005|Eight Sets|人偶|typed' && !s.open &&
    s.ids.split(',').sort().join() === 'fig:st003,fig:st005,set:col02' && s.notes === 'st005=盒損', JSON.stringify([b4, gone4, came4, s]));
  await leave(q, s);
  s = await state(q);
  ok('D edit window, row saved back by 看完整資料: Back returns to the collection with focus on that row\'s button', came4 && s.hash === '#collection' && s.view === 'collection' && s.focus === 'BUTTON[edit fig:st005]' && s.cards.split(',').indexOf('fig:st005') >= 0, JSON.stringify([came4, s]));

  // --- 8: the window is opened while data/meta.json is still on its way
  // (probe: when the button comes in, tap 60 ms later where the 關閉 button is, to see whether a tap in that instant is taken)
  const lateWindow = async probe => {
    const { ctx: c8, page: p } = await open(null, true);
    let letGo; const gate = new Promise(res => { letGo = res; });
    let held = 0;
    await c8.route('**/data/meta.json', async route => { held++; await gate; await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(cat.meta) }).catch(() => {}); });
    await openScan(p); await seed(p);
    await p.goto(URL0 + '#collection'); await p.reload(); await p.waitForSelector('#colList [data-act="edit"]');
    await openEd(p, 'fig:st003'); await p.waitForTimeout(500);
    const early = await slot(p);
    // the moment the slot under the title comes into view: where the first field is then, and - for the probe - whether the tap is taken
    await p.evaluate(probe => { const sl = document.querySelector('#iInfo'), y = () => Math.round(document.querySelector('#iName').getBoundingClientRect().top), pop = window.__pop = { y0: y(), y1: null, open: null };
      new MutationObserver(() => { if (pop.y1 !== null || !sl.getClientRects().length) return; pop.y1 = y();
        if (probe) setTimeout(() => { document.querySelector('#dlgItem [data-act="close-dlg"]').click(); pop.open = document.querySelector('#dlgItem').open; }, 60); else pop.open = true; }).observe(sl, { attributes: true, attributeFilter: ['hidden'], childList: true, subtree: true }); }, !!probe);
    letGo();
    const popped = await p.waitForFunction(() => window.__pop.y1 !== null && window.__pop.open !== null, null, { timeout: 8000 }).then(() => true, () => false);
    const still = await p.evaluate(() => document.querySelector('#dlgItem').open), btn = still ? await button(p) : false;
    return { p, held, early, popped, btn, pop: await p.evaluate(() => window.__pop), late: await slot(p), open: still };
  };
  const w = await lateWindow(false), p = w.p;
  ok('D edit window opened while data/meta.json is still on its way: no button at first, but its place is kept with 查詢目錄資料…; once the catalogue has arrived the window gets 看完整資料, with the number, and the fields below have not moved', w.held >= 1 && w.early.shown && w.early.text === '查詢目錄資料…' && !w.early.btn && w.popped && w.open && w.btn && w.late.shown && w.late.btn && w.late.id === 'st003' &&
    w.late.text === '看完整資料與開價' && w.late.h >= 44 && w.pop.y1 === w.pop.y0, JSON.stringify([w.held, w.early, w.popped, w.btn, w.late, w.pop]));
  await p.waitForTimeout(450);
  let came8 = false; if (w.btn) { await p.click('#iInfo [data-act="info-row"]'); came8 = await typedCard(p); await p.waitForTimeout(200); }
  const s8 = await state(p);
  ok('D edit window opened while data/meta.json is still on its way: the button that arrived opens the look-up', w.btn && came8 && s8.hash === '#find=st003' && s8.card === 'st003|Will Byers|人偶|typed' && !s8.open, JSON.stringify([w.btn, came8, s8]));
  const w2 = await lateWindow(true);
  ok('D edit window opened while data/meta.json is still on its way: when the slot for the button comes in under the title, the fields below it stay where they are - or, if they move, a tap in that instant is not taken (here: one on 關閉, 60 ms later)', w2.popped && (w2.pop.y1 === w2.pop.y0 || w2.pop.open === true),
    JSON.stringify([w2.popped, w2.pop, w2.late]));
  });

  /* ===== D23. another recognition type is tapped after a result: the results area keeps its height while the rescan runs ===== */
  await section('another recognition type after a result', async () => {
  reset(); useCat(); fakeItems = [will];
  const { page: q } = await open();
  const tall = await mkPng(q, 900, 1600);
  // the results area, the row of types and the page position, as they are now
  const snap = () => q.evaluate(() => { const r = document.querySelector('#results'), m = document.querySelector('.modes'), p = r.querySelector(':scope > p.note'), tab = Math.min(document.querySelector('.tabbar').getBoundingClientRect().top, document.querySelector('.tabbar a.scan').getBoundingClientRect().top), pr = p ? p.getBoundingClientRect() : null;      // r13: the round scan button stands out of the bar: seen means above that too
    return { y: Math.round(window.scrollY), modes: Math.round(m.getBoundingClientRect().top * 10) / 10, h: r.offsetHeight, min: r.style.minHeight, cssMin: getComputedStyle(r).minHeight, text: r.textContent.replace(/\s+/g, ' ').trim().slice(0, 24), kids: r.children.length,
      lineSeen: !!pr && pr.top >= m.getBoundingClientRect().bottom - 1 && pr.bottom <= tab && pr.height > 0, busy: document.querySelector('#stage').classList.contains('busy'), mode: (document.querySelector('input[name="mode"]:checked') || {}).value || '',
      card: !!r.querySelector('.match'), err: !!r.querySelector('.errbox'), typed: !!r.querySelector('.match.typed') }; });
  // from now on: where the row of types and the page are, frame by frame, and every scroll
  const track = () => q.evaluate(() => { const t = window.__tr = { on: true, modes: [], ys: [], scrolls: 0 }, m = document.querySelector('.modes');
    const note = () => { const v = Math.round(m.getBoundingClientRect().top * 10) / 10, y = Math.round(window.scrollY); if (t.modes.indexOf(v) < 0) t.modes.push(v); if (t.ys.indexOf(y) < 0) t.ys.push(y); };
    const loop = () => { if (!t.on) return; note(); requestAnimationFrame(loop); };
    window.addEventListener('scroll', () => { if (t.on) { t.scrolls++; note(); } }); note(); loop(); });
  const tracked = () => q.evaluate(() => { const t = window.__tr; t.on = false; return { modes: t.modes, ys: t.ys, scrolls: t.scrolls }; });
  // a tap on a type, made inside the page (a tap through the test driver would first scroll the row into view by itself); resolves when the rescan has been sent
  const tapType = async v => { const n = reqs.length, t0 = Date.now(); await q.evaluate(v => { document.querySelector('.modes input[value="' + v + '"]').click(); }, v);
    while (reqs.length === n && Date.now() - t0 < 8000) await q.waitForTimeout(30); return reqs.length > n; };
  const settle = async () => { await idle(q); await q.waitForSelector('#resHead'); await q.waitForTimeout(500); };
  await scanPic(q, tall); await q.waitForSelector('#results .detail dl'); await twSettled(q); await q.waitForTimeout(600);
  const s0 = await snap();
  apiDelay = 2500; await track();
  const sent1 = await tapType('fig'); await q.waitForTimeout(400);
  const s1 = await snap(), path1 = last() ? last().url : '';
  await settle();
  const s2 = await snap(), tr = await tracked();
  // where this starts: the page has scrolled to the result - the row of types at the top of the screen, the photo above it, a card below
  const start = s0.y > 100 && Math.abs(s0.modes - 8) <= 1 && s0.card && s0.min === '' && s0.h > 400 && s0.mode === 'auto';
  ok('D type row, tapping another type after a result: while the rescan runs the results area keeps its height and shows 辨識中… in view, right under the row of types', start && sent1 && /\/predict\/figs\/$/.test(path1) && s1.busy && s1.mode === 'fig' && s1.h === s0.h && s1.min === s0.h + 'px' &&
    s1.text === '辨識中…' && s1.kids === 1 && s1.lineSeen && !s1.card, JSON.stringify([start, sent1, path1, s0, s1]));
  ok('D type row, tapping another type after a result: the row of types does not move under the finger and the page does not scroll - while the rescan runs and when its result comes', start && s1.modes === s0.modes && s1.y === s0.y && s2.modes === s0.modes && s2.y === s0.y &&
    tr.modes.join() === String(s0.modes) && tr.ys.join() === String(s0.y) && tr.scrolls === 0, JSON.stringify([start, s0.modes, s0.y, s1.modes, s1.y, s2.modes, s2.y, tr]));
  ok('D type row: when the result of the rescan is there, no min-height is left on the results area', s2.card && !s2.busy && s2.min === '' && s2.cssMin === '0px' && s2.h === s0.h, JSON.stringify(s2));
  // a number is looked up while the area is being held
  apiDelay = 4000;
  const sent2 = await tapType('part'); await q.waitForTimeout(300);
  const s3 = await snap();
  const came = await lookUp(q, 'st003', 'st003', 8000); await q.waitForTimeout(200);
  const s4 = await snap();
  ok('D type row: a number looked up while the results area is held for a rescan - no min-height is left on it, and the card of that number is all there is', sent2 && s3.min === s0.h + 'px' && s3.text === '辨識中…' && came && s4.typed && s4.min === '' && s4.cssMin === '0px', JSON.stringify([sent2, s3, came, s4]));
  // a rescan that fails
  await q.evaluate(() => { location.hash = '#scan'; }); await q.waitForFunction(() => !document.querySelector('#results .match.typed'));
  apiDelay = 120; apiMode = 'ok'; await scanPic(q, tall); await q.waitForSelector('#results .detail dl'); await q.waitForTimeout(600);
  const s5 = await snap();
  await q.evaluate(() => { const r = document.querySelector('#results'); window.__mins = []; new MutationObserver(() => { const v = r.style.minHeight + '|' + r.textContent.replace(/\s+/g, ' ').trim().slice(0, 6); if (window.__mins[window.__mins.length - 1] !== v) window.__mins.push(v); }).observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] }); });
  apiMode = '500';
  const sent3 = await tapType(s5.mode === 'set' ? 'fig' : 'set');
  const failed = await q.waitForSelector('#results .errbox', { timeout: 15000 }).then(() => true, () => false); await q.waitForTimeout(300);
  const s6 = await snap(), mins = await q.evaluate(() => window.__mins);
  ok('D type row: a rescan that fails - the area was held while it ran, and no min-height is left once the error is shown', s5.card && s5.min === '' && sent3 && failed && s6.err && s6.min === '' && s6.cssMin === '0px' && mins.indexOf(s5.h + 'px|辨識中…') >= 0 && /^\|/.test(mins[mins.length - 1]),
    JSON.stringify([s5, sent3, failed, s6, mins]));
  // the rescan of a framed part of the photo is another matter: the page goes to the photo and comes back to the result
  apiMode = 'ok'; apiDelay = 120; await scanPic(q, tall); await q.waitForSelector('#results .detail dl'); await q.waitForTimeout(600);
  await q.evaluate(() => { window.__sc = []; const o = window.scrollTo; window.scrollTo = function () { const y0 = Math.round(window.scrollY); o.apply(window, arguments); window.__sc.push([y0, Math.round(window.scrollY)]); }; });
  const tapIn = sel => q.evaluate(s => { document.querySelector(s).click(); }, sel);
  await q.evaluate(() => { document.querySelector('.modes').scrollIntoView(); }); await tapIn('[data-act="crop"]'); await q.waitForSelector('[data-act="crop-cancel"]'); await q.waitForTimeout(450);
  await tapIn('[data-act="crop-preset"][data-i="c"]'); await q.waitForTimeout(450);
  await q.evaluate(() => { window.__sc.length = 0; });
  apiDelay = 1500;
  const n7 = reqs.length, t7 = Date.now(); await tapIn('[data-act="crop-go"]');
  while (reqs.length === n7 && Date.now() - t7 < 8000) await q.waitForTimeout(30);
  await q.waitForTimeout(300);
  const s7 = await snap();
  await settle(); await q.waitForTimeout(200);
  const s8 = await snap(), sc = await q.evaluate(() => window.__sc.slice());
  ok('D type row: the rescan of a framed part (框選範圍重掃) is not held - the results area is empty while it runs, with no min-height - and the page then scrolls to its result with one scrollTo', reqs.length > n7 && s7.busy && s7.min === '' && s7.cssMin === '0px' && s7.text === '' && s7.kids === 0 &&
    s8.card && s8.min === '' && sc.length === 1 && sc[0][1] === s8.y && s8.y > 100 && Math.abs(s8.modes - 8) <= 1, JSON.stringify([s7, s8, sc]));
  });

  /* ===== D24. names from the catalogue that are longer than the page keeps: where the cut falls ===== */
  await section('long names: where the cut falls', async () => {
  reset(); useCat();
  const E = '\u{1F600}', rep = (ch, n) => new Array(n + 1).join(ch);
  // every text here is longer than the page keeps (name 200, theme and part name 120, colour 60): the cut falls in the middle of an emoji, or right after a space
  cat.files['fig/ln-0.json'] = { colors: { '1': rep('C', 59) + E + E }, parts: { p1: rep('P', 119) + ' tail of the part name' },
    figs: { ln001: { rb: 'fig-000301', name: rep('N', 199) + E + E, year: 2020, theme: rep('T', 119) + ' and more words', nsets: 1, parts: [['p1', '1', 1, '']], sets: [['75810-1', rep('S', 119) + E + ' set', 2019, 1]] } } };
  fakeItems = [figItem('ln001', 'Long Names')];
  const { page: q } = await open({ viewport: { width: 320, height: 640 } });
  await scan(q); await q.waitForSelector('#results .detail dl', { timeout: 15000 });
  // the texts exactly as they are in the page - nothing trimmed here
  const raw = await q.evaluate(() => { const d = document.querySelector('#results .match .detail'), dd = t => { const dt = Array.from(d.querySelectorAll('dl.dkv > dt')).find(x => x.textContent === t); return dt ? dt.nextElementSibling.textContent : null; };
    const safe = s => s.replace(/[\uD800-\uDFFF]/g, '?');      // a half character cannot be sent back to the test as it is
    const info = s => s == null ? null : { len: s.length, half: /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(s), endsInSpace: /\s$/.test(s), last: s.charCodeAt(s.length - 1), one: safe(s.replace(/(.)\1+/g, '$1')) };
    const sub = d.querySelector('.plist .sub').textContent, set = d.querySelector('.slist a').textContent;
    return { name: info(dd('Rebrickable 名稱')), theme: info(dd('主題')), part: info(d.querySelector('.plist .nm').textContent), colour: info(sub.split('・')[0]), sub: safe(sub.slice(-6)), set: info(set), aria: info(d.querySelector('.plist .cnt').getAttribute('aria-label')),
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  ok('D long names: a text cut in the middle of an emoji shows no half character - the Rebrickable 名稱 (200), a colour (60), a set name (120)', !!raw.name && raw.name.len === 199 && !raw.name.half && raw.name.one === 'N' && raw.colour.len === 59 && !raw.colour.half && raw.colour.one === 'C' && raw.sub === 'CCC・p1' &&
    !raw.set.half && raw.set.one === '75810-1　S（2019）' && raw.set.len === '75810-1　（2019）'.length + 119 && !raw.aria.half, JSON.stringify(raw));
  ok('D long names: a text whose cut falls right after a space has no space left at its end - the 主題 (120), a part name (120)', !!raw.theme && raw.theme.len === 119 && !raw.theme.endsInSpace && raw.theme.one === 'T' && raw.part.len === 119 && !raw.part.endsInSpace && raw.part.one === 'P' && raw.over <= 0, JSON.stringify([raw.theme, raw.part, raw.over]));
  });

  /* ===== D16. a catalogue file that never answers ===== */
  await section('catalogue that never answers', async () => {
  const WAIT = 12000;      // CAT_TIMEOUT in the page
  const mp = await metaPage; if (!mp || mp.err) throw new Error('the page without meta.json could not be opened: ' + (mp ? mp.err : 'not started'));
  opened.push(mp.ctx);
  const b = mp.page;
  if (Date.now() - metaReqs[0] < WAIT + 1500) await b.waitForTimeout(WAIT + 1500 - (Date.now() - metaReqs[0]));      // the attempt made while loading has to be over
  // what the results area (or one block in it) says, each time it changes, with the time in ms
  const watchBox = (page, sel) => page.evaluate(sel => { window.__log = []; const box = document.querySelector('#results'); const snap = () => { const e = sel ? box.querySelector(sel) : box, s = e ? e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) : '';
    if (!window.__log.length || window.__log[window.__log.length - 1].s !== s) window.__log.push({ t: Math.round(performance.now()), s }); };
    snap(); new MutationObserver(snap).observe(box, { childList: true, subtree: true, characterData: true }); }, sel || '');
  // page B: a look-up by number while data/meta.json does not answer
  await watchBox(b);
  const nMeta = metaReqs.length;
  await b.fill('#findQ', 'st003'); await b.press('#findQ', 'Enter');
  // page A: a recognised figure whose file does not answer
  reset(); useCat(); fakeItems = [will];
  const { ctx: ca, page: a } = await open(null, true);
  const asked = [];
  await ca.route('**/data/fig/st-0.json', () => { asked.push(Date.now()); });      // never fulfilled
  await load(a); await watchBox(a, '.detail');
  await a.locator('[data-act="pick"]').first().focus();
  await scan(a);
  const d1 = await detail(a), f1 = await focusOf(a);
  const pos1 = await above(a);
  const failed = await a.waitForSelector('.detail [data-act="info-retry"]', { timeout: 30000 }).then(() => true, () => false);
  const tookA = asked.length ? Date.now() - asked[0] : -1;      // from the moment the file was asked for
  const d2 = await detail(a), la = await a.evaluate(() => window.__log.filter(x => x.s));
  ok('D catalogue file that never answers: the card comes with the looking line, and ' + WAIT / 1000 + ' s after the file was asked for the block says it could not be read, with a 再試一次 button; nothing above moves, focus stays, the file is asked for once',
    failed && d1.msg === '查詢年份、套組和零件清單…' && d1.retry === null && d2.msg === '讀不到年份、套組和零件清單，可能是網路不穩。再試一次' && !!d2.retry && d2.retry.on && d2.retry.h >= 44 && la.length === 2 && /^查詢年份/.test(la[0].s) && /^讀不到/.test(la[1].s) &&
    tookA >= WAIT - 500 && tookA <= WAIT + 8000 && la[1].t - la[0].t >= WAIT - 3000 && asked.length === 1 && pos1 === await above(a) && f1 === 'H2#resHead' && await focusOf(a) === f1, JSON.stringify([failed, d1.msg, d2.msg, d2.retry, la, tookA, asked.length, f1, await focusOf(a)]));
  // the button asks again; this time the file answers
  await ca.unroute('**/data/fig/st-0.json'); cat.hits = [];
  if (failed) await a.click('.detail [data-act="info-retry"]');
  const back = failed && await a.waitForSelector('#results .detail dl', { timeout: 15000 }).then(() => true, () => false);
  const d3 = await detail(a);
  ok('D catalogue file that never answers: 再試一次 asks for the file again, and the details come once it answers', back && d3.order === '年份|主題|套組|編號' && d3.parts.length === 4 && dataHits().join() === 'fig/st-0.json', JSON.stringify([failed, back, d3 && d3.order, dataHits()]));
  // page B
  const errB = await b.waitForSelector('#results .errbox', { timeout: 30000 }).then(() => true, () => false);
  const lb = await b.evaluate(() => window.__log), tookB = lb.length >= 2 ? lb[lb.length - 1].t - lb[lb.length - 2].t : -1;
  const eb = await b.evaluate(() => { const e = document.querySelector('#results .errbox'), r = e && e.querySelector('[data-act="find-retry"]'); return { t: e ? e.textContent.replace(/\s+/g, ' ').trim() : '', retry: r ? r.textContent : '', h: r ? Math.round(r.getBoundingClientRect().height) : 0, card: !!document.querySelector('#results .match') }; });
  ok('D data/meta.json that never answers: a look-up by number says it is looking and, ' + WAIT / 1000 + ' s after it asked for the file again, that the catalogue could not be read, with a 再試一次 button', errB && lb.length >= 2 && lb[lb.length - 2].s === '查詢「st003」…' &&
    eb.t === '這次沒查成功讀不到目錄檔（data/meta.json）：可能是網路不穩，也可能是這個網站沒有附目錄資料。再試一次' && eb.retry === '再試一次' && eb.h >= 44 && !eb.card && tookB >= WAIT - 500 && tookB <= WAIT + 8000 && nMeta === 1 && metaReqs.length === 2,
    JSON.stringify([errB, lb, tookB, eb, nMeta, metaReqs.length]));
  // page C: opened with the number in the address (a shared link) while data/meta.json does not answer; it has been waiting since the suite began
  const lp = await linkPage; if (!lp || lp.err) throw new Error('the page opened with a number in the address could not be opened: ' + (lp ? lp.err : 'not started'));
  opened.push(lp.ctx);
  const errC = await lp.page.waitForSelector('#results .errbox', { timeout: 30000 }).then(() => true, () => false);
  const lc = await lp.page.evaluate(() => window.__log), endC = lc.length ? lc[lc.length - 1] : { t: -1, s: '' };
  ok('D data/meta.json that never answers, page opened with a number in the address: it says it is looking and gives up ' + WAIT / 1000 + ' s after the page asked for the file - one time-out, not two', errC && lc.length >= 2 && lc.some(x => x.s === '查詢「st003」…') &&
    /^這次沒查成功讀不到目錄檔（data\/meta\.json）/.test(endC.s) && endC.t >= WAIT - 500 && endC.t <= WAIT + 8000, JSON.stringify([errC, lc, linkReqs.length]));
  await lp.page.waitForTimeout(1500);      // a second request would have gone out by now
  ok('D data/meta.json that never answers, page opened with a number in the address: the file was asked for once - having waited the whole ' + WAIT / 1000 + ' s for it, the look-up does not ask again', errC && linkReqs.length === 1, JSON.stringify([errC, linkReqs.length, linkReqs.map(t => t - linkReqs[0])]));
  });

  /* ===== D17. what the suite asked the network for ===== */
  await section('requests', async () => {
  const hostOf = u => { try { const p = new URL(u); return p.protocol === 'blob:' || p.protocol === 'data:' ? p.protocol : p.origin; } catch (e) { return u; } };
  const allowed = [ORIGIN, 'https://api.brickognize.com', 'https://api.biggo.com', 'https://cdn.rebrickable.com', 'https://storage.googleapis.com', 'blob:', 'data:'];
  const hosts = Array.from(new Set(allReq.map(r => hostOf(r.url))));
  ok('D requests: only this site, the recognition and price services, and the two picture hosts were contacted', hosts.every(h => allowed.indexOf(h) >= 0) && hosts.indexOf('https://cdn.rebrickable.com') >= 0, hosts.join(' '));
  const data = allReq.filter(r => /\/data\//.test(r.url));
  ok('D requests: catalogue files are only fetched from this site\'s own /data/ folder, by their plain names', data.length > 20 && data.every(r => r.url.indexOf(ORIGIN + '/data/') === 0 && /\/data\/(meta\.json|fig\/[a-z0-9_]+-\d+\.json|set\/(n-\d+|a-[a-z]{1,3}|_)\.json)$/.test(r.url)), Array.from(new Set(data.filter(r => r.url.indexOf(ORIGIN + '/data/') !== 0).map(r => r.url))).join(' '));
  const imgs = allReq.filter(r => r.type === 'image' && !/^(blob|data):/.test(r.url));
  ok('D requests: pictures only come from cdn.rebrickable.com/media/ and the recognition service\'s thumbnails', imgs.length > 10 && imgs.every(r => r.url.indexOf(RB) === 0 || r.url.indexOf('https://storage.googleapis.com/brickognize-static/') === 0), Array.from(new Set(imgs.filter(r => r.url.indexOf(RB) !== 0 && r.url.indexOf('https://storage.googleapis.com/brickognize-static/') !== 0).map(r => r.url))).join(' '));
  const rbImgs = allReq.filter(r => r.url.indexOf(RB) === 0);
  ok('D requests: Rebrickable pictures are asked for without a Referer', rbImgs.length > 5 && rbImgs.every(r => !r.referer), JSON.stringify(rbImgs.filter(r => r.referer).slice(0, 3)));
  });
  }
