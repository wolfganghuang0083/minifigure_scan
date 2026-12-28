  /* ---------- B. the search page (搜尋): what is read and when, sorting, years, chips, 目錄／收藏, text, groups, 500 at a time, grid and list, the part window,
     cards and 回到搜尋, #search=…, slow, failing and junk files, parts checklist, pictures, privacy; and at the end the real files of data/browse ---------- */
  {
  reset();
  const J = JSON.stringify, RB = 'https://cdn.rebrickable.com/media/';
  const small = p => /^parts\/elements\//.test(p) ? RB + p : RB + 'thumbs/' + p + '/250x250p.jpg';      // the picture host's small version; parts/elements/ is small already
  // A figure the catalogue has no picture of shows the recognition service's, the store the scan results' thumbnails come from
  const SHOT = no => 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/' + no + '/0.webp', isPic = u => u.indexOf(RB) === 0 || /^https:\/\/storage\.googleapis\.com\/brickognize-static\/thumbnails\/v5\.0\/fig\/[a-z0-9][a-z0-9._-]*\/0\.webp$/.test(u);

  /* ----- list files made by hand. One line per item, in the order the files have (newest year first, then natural number order).
     fig: [number, name, year, theme, pieces, sets, picture]   set: [number, other number, name, year, theme, pieces, figures, picture]
     part: [number, name, category, first year, last year, sets, [[colour, picture code], …]] ----- */
  const COLOURS = { 4: ['Red', 'C91A09'], 15: ['White', 'FFFFFF'], 0: ['Black', '05131D'], 72: ['Dark Bluish Gray', '6C6E68'], 9999: ['[No Color/Any Color]', '05131D'] };
  const fileOf = y => !y ? '0' : y >= 2010 ? String(y) : Math.floor(y / 10) * 10 + 's';
  const make = (kind, rows) => {
    const yi = kind === 'fig' ? 2 : 3, li = kind === 'set' ? 4 : kind === 'fig' ? 3 : 2, by = {}, order = [], years = {}, labels = {}, hues = {}, files = {};
    rows.forEach(r => { const f = fileOf(r[yi]); if (!by[f]) { by[f] = []; order.push(f); } by[f].push(r); if (r[yi]) years[r[yi]] = (years[r[yi]] || 0) + 1; if (r[li]) labels[r[li]] = (labels[r[li]] || 0) + 1;
      if (kind === 'part') r[6].forEach(c => { hues[c[0]] = (hues[c[0]] || 0) + 1; }); });
    order.forEach(f => {
      const L = by[f], names = Array.from(new Set(L.map(r => r[li]))).sort(), at = r => names.indexOf(r[li]), col = i => L.map(r => r[i]), d = files['browse/' + kind + '-' + f + '.json'] = {};
      if (kind === 'part') {
        const cols = Array.from(new Set([].concat(...L.map(r => r[6].map(c => c[0])))));
        Object.assign(d, { cats: names, cols: cols.map(c => [c].concat(COLOURS[c])), id: col(0), name: col(1), cat: L.map(at), y0: col(3), y1: col(4), ns: col(5), col: L.map(r => r[6].map(c => cols.indexOf(c[0]))), ci: L.map(r => r[6].map(c => c[1])) });
      } else if (kind === 'fig') Object.assign(d, { themes: names, id: col(0), name: col(1), year: col(2), theme: L.map(at), np: col(4), ns: col(5), img: col(6) });
      else Object.assign(d, { themes: names, id: col(0), alt: col(1), name: col(2), year: col(3), theme: L.map(at), np: col(5), nf: col(6), img: col(7) });
    });
    const sum = { n: rows.length, none: rows.filter(r => !r[yi]).length, files: order.map(f => [f, by[f].length]), years: Object.keys(years).map(Number).sort((a, b) => a - b).map(y => [y, years[y]]) };
    const lab = Object.keys(labels).sort().map(t => [t, labels[t]]);
    if (kind === 'part') { sum.cats = lab; sum.colors = Object.keys(hues).map(Number).sort((a, b) => hues[b] - hues[a] || a - b).map(c => [c].concat(COLOURS[c], hues[c])); } else sum.themes = lab;
    return { sum, files };
  };
  const site = (fig, set, part) => { const f = make('fig', fig), s = make('set', set), p = make('part', part); return Object.assign({ 'browse/index.json': { v: 1, fig: f.sum, set: s.sum, part: p.sum } }, f.files, s.files, p.files); };
  const pic = no => 'sets/' + no + '/1.jpg', UUID = '0a1b2c3d-1111-2222-3333-0123456789ab', UUID2 = '99aabbcc-1111-2222-3333-0123456789ab';
  const FIG = [
    ['ani001', 'Fox', 2026, 'Animal Crossing', 3, 1, pic('ani001')], ['sw0002', 'Boba Fett', 2026, 'Star Wars / Episode V', 5, 3, pic('sw0002')], ['sw0010', 'anakin', 2026, 'Star Wars / Episode I', 4, 12, pic('sw0010')],
    ['sw0010a', 'Émile Droid', 2026, 'Star Wars', 4, 1, ''],
    ['st003', 'Will Byers', 2019, 'Stranger Things', 4, 1, 'sets/fig-006407/60531.jpg'], ['st010', 'Mike Wheeler', 2019, 'Stranger Things', 5, 1, pic('st010')],
    ['cty2', 'Police Officer', 2010, 'City / Police', 4, 2, pic('cty2')], ['cty10', 'Postman', 2010, 'City Extra', 2, 2, pic('cty10')],
    ['sw0585', 'Clone Trooper, 501st Legion', 2009, 'Star Wars / The Clone Wars', 5, 4, pic('sw0585')], ['hp001', 'Harry Potter', 2001, 'Harry Potter', 4, 2, pic('hp001')],
    ['old002', 'Zeppelin Pilot', 1978, '', 0, 0, pic('old002')],
    ['gen001', 'Generic Man', 0, 'City', 1, 0, pic('gen001')], ['gen002', 'Fox', 0, '', 3, 0, '']];
  const SET = [
    ['10-1', '', 'Small Box', 2026, 'City', 10, 1, pic('10-1')], ['375-2', '', 'Yellow Castle', 2026, 'Castle', 767, 14, pic('375-2')], ['10188-1', '', 'Death Star', 2026, 'Star Wars', 3803, 24, pic('10188-1')],
    ['75810-1', '', 'The Upside Down', 2019, 'Stranger Things', 2287, 8, 'sets/75810-1/15524.jpg'],
    ['col04-10', '8804-10', 'Sailor', 2011, 'Collectible Minifigures / Series 4', 6, 1, 'sets/8804-10/13891.jpg'], ['col04-11', '8804-11', 'Kimono Girl', 2011, 'Collectible Minifigures / Series 4', 6, 1, pic('8804-11')],
    ['8-2', '', 'Alpha Team', 2005, 'Town / Race', 100, 0, pic('8-2')], ['8-10', '', 'basic box', 2005, 'Basic', 100, 0, pic('8-10')],
    ['700-1', '', 'Gift Package', 1965, '', 0, 0, ''],
    ['k34-1', '', 'Unknown Kit', 0, 'City / Police', 50, 2, pic('k34-1')]];
  const PART = [
    ['3070pr1', 'Tile 1 x 1 Print', 'Tiles Printed', 2026, 2026, 1, [[15, UUID]]], ['11000', 'Plate Special', 'Plates', 2026, 2026, 2, [[0, 1], [15, 300012]]],
    ['973c28h02pr4830', 'Torso Will', 'Minifig Upper Body / Torso', 2019, 2024, 3, [[4, 6252343]]],
    ['32062', 'Axle 2', 'Technic Axles', 2005, 2026, 900, [[0, 300126], [4, 300122], [72, 300172]]],
    ['3001', 'Brick 2 x 4', 'Bricks', 1979, 2026, 5000, [[4, 300121], [15, 1], [0, UUID2], [72, '/parts/extra/3001-72.jpg'], [9999, 0]]],
    ['3626BPR0001', 'Head Upper', 'Minifig Heads', 1978, 1999, 1, [[4, 1]]],
    ['x9', 'mystery', '', 0, 0, 0, []]];
  const SMALL = site(FIG, SET, PART);
  // 1,120 figures: enough for three helpings of 500, spread over six years in five files
  const BIG = [];
  [[2026, 300, 'ba'], [2025, 300, 'bb'], [2024, 300, 'bc'], [2005, 120, 'bd'], [2003, 80, 'be'], [0, 20, 'bz']].forEach(([y, n, a]) => {
    for (let i = 1; i <= n; i++) BIG.push([a + String(i).padStart(4, '0'), 'Item ' + a + ' ' + i, y, i % 3 ? 'City' : 'Space / Base', i % 7, i % 5, i === n ? '' : pic(a + i)]); });
  const LARGE = site(BIG, SET, PART), bigIds = (a, from, to) => { const o = []; for (let i = from; i <= to; i++) o.push(a + String(i).padStart(4, '0')); return o; };
  // thirteen files, and the newest year alone fills the first 500
  const LONG = [];
  for (let i = 1; i <= 520; i++) LONG.push(['ma' + String(i).padStart(4, '0'), 'Filler ' + i, 2026, 'City', 1, 1, pic('ma' + i)]);
  for (let y = 2025; y >= 2016; y--) LONG.push(['mb' + y, 'Rare Knight ' + y, y, 'Castle', 1, 1, pic('mb' + y)], ['mc' + y, 'Common Wizard ' + y, y, 'City', 1, 1, pic('mc' + y)]);
  LONG.push(['md2005', 'Rare Knight 2005', 2005, 'Castle', 1, 1, pic('md')], ['mz1', 'Rare Knight Undated', 0, 'Castle', 1, 1, pic('mz')]);
  const MANY = site(LONG, SET, PART), manyFiles = make('fig', LONG).sum.files.map(f => 'fig-' + f[0]);

  /* ----- the full cards behind some of the cells (the files the number look-up reads) ----- */
  const willParts = [['q3000', '78', 1, ''], ['q3001', '4', 2, 'parts/elements/3001.jpg'], ['q3002', '4', 1, '']];
  const bigCards = {}; bigIds('ba', 1, 249).forEach(id => { bigCards[id] = { rb: 'fig-000001', name: 'Card of ' + id, year: 2026, theme: 'City', nsets: 0, parts: [], sets: [] }; });
  const CARDS = {
    'fig/st-0.json': { colors: { 4: 'Red', 78: 'Light Nougat' }, parts: { q3000: 'Head', q3001: 'Torso', q3002: 'Legs' }, figs: { st003: { rb: 'fig-006407', name: 'Will Byers', img: 'sets/fig-006407/60531.jpg', year: 2019, theme: 'Stranger Things', nsets: 1, parts: willParts,
      sets: [['75810-1', 'The Upside Down', 2019, 1]] } } },
    'fig/sw-2.json': { colors: {}, parts: {}, figs: { sw0585: { rb: 'fig-001111', name: 'Clone Trooper, 501st Legion', year: 2009, theme: 'Star Wars', nsets: 0, parts: [], sets: [] } } },
    'fig/ba-0.json': { colors: {}, parts: {}, figs: bigCards },
    'set/n-303.json': { sets: { '75810-1': { name: 'The Upside Down', img: 'sets/75810-1/15524.jpg', np: 2287, theme: 'Stranger Things', year: 2019, figs: [['st003', 'Will Byers', 1, 'sets/fig-006407/60531.jpg']] } } },
    'set/a-col.json': { sets: { 'col04-10': { bl: 'col04-10', rb: '8804-10', name: 'Sailor', np: 6, theme: 'Collectible Minifigures', year: 2011, figs: [] } } } };

  /* ----- the wire: which list files are asked for, how many at once, and files that are held back or broken on purpose ----- */
  let seen = [], flight = 0, most = 0, gate = {}, bad = {};
  const hold = (...names) => names.forEach(n => { let go; const pr = new Promise(r => { go = r; }); gate[n] = { pr, go }; });
  const free = (...names) => (names.length ? names : Object.keys(gate)).forEach(n => { if (gate[n]) gate[n].go(); });
  const hook = async route => {
    const n = new URL(route.request().url()).pathname.split('/data/browse/')[1].replace(/\.json$/, '');
    seen.push(n); flight++; most = Math.max(most, flight);
    try {
      if (gate[n]) await gate[n].pr;
      flight--;
      const b = bad[n];
      if (b === 'cut') await route.abort('failed'); else if (typeof b === 'number') await route.fulfill({ status: b, body: 'x' });
      else if (b !== undefined) await route.fulfill({ status: 200, contentType: 'application/json', body: b.text !== undefined ? b.text : J(b) }); else await route.fallback();
    } catch (e) {}      // the page was closed while the file was held back
  };
  const asks = async (p, n) => { const t0 = Date.now(); while (seen.length < n && Date.now() - t0 < 10000) await p.waitForTimeout(25); await p.waitForTimeout(150); return seen.slice(); };      // n files asked for, and time for one too many
  const every = [];      // each address any page of this part asked for
  // o.hash: where to open; o.store: what this device already has; o.ctx: context options; o.raw: do not wait for the list; o.before(ctx, page): more fakes
  const open = async (files, o) => {
    o = o || {};
    reset(); cat.mode = 'on'; cat.meta = { figs: 3, files: 3, sets: 2, set_files: 2, source: 'Rebrickable', updated: '2026-12-26' }; cat.files = Object.assign({}, CARDS, files);
    seen = []; flight = 0; most = 0; gate = {}; bad = Object.assign({}, o.bad); hold(...(o.hold || []));
    const st = Object.assign({}, o.store), x = await mk(Object.assign({ storageState: { cookies: [{ name: 'c', value: '1', domain: 'localhost', path: '/', expires: -1, httpOnly: false, secure: false, sameSite: 'Lax' }],
      origins: [{ origin: new URL(URL0).origin, localStorage: Object.keys(st).map(k => ({ name: 'mfs.' + k, value: J(st[k]) })) }] } }, o.ctx || {}));
    await x.route('**/data/browse/**', hook);
    await x.addInitScript(() => { const f = window.fetch; window.__f = []; window.fetch = function (u, i) { window.__f.push([String(u), i && i.credentials]); return f.apply(this, arguments); }; });
    const p = await x.newPage(); watch(p); p.net = [];
    p.on('request', r => { if (!/^(data|blob):/.test(r.url())) { p.net.push(r.url()); every.push(r.url()); } });
    if (o.before) await o.before(x, p);
    p.done = async () => { free(); await x.close(); };
    await p.goto(URL0 + (o.hash || ''));
    if (!o.raw) await still(p);
    return p;
  };
  // the list is drawn to the end and nothing is on its way
  const still = p => p.waitForFunction(() => { const b = document.querySelector('#sResults'), s = document.querySelector('#sStatus').textContent; return !b.hasAttribute('aria-busy') && !b.classList.contains('stale') && !/^讀取/.test(s) && !/讀取更多/.test(b.textContent) && (b.children.length > 0 || s !== ''); }, null, { timeout: 25000 });
  const later = (p, ms) => p.evaluate(t => new Promise(r => setTimeout(r, t)), ms);      // counted by the page's own clock: whatever the page had set for an earlier moment has happened by then, however slow the machine is

  /* ----- reading the page ----- */
  const see = p => p.evaluate(() => {
    const $ = s => document.querySelector(s), tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : null, vis = e => !!e && e.getClientRects().length > 0, a = document.activeElement;
    const o = { hash: location.hash, title: document.title, h1: tx($('#viewTitle')), on: vis($('#view-search')), q: $('#sQ').value, kind: ($('input[name="skind"]:checked') || {}).value, groups: [], ids: [] };
    let g = null;
    document.querySelectorAll('#sResults h2.sg, #sResults .cell').forEach(e => {
      if (e.tagName === 'H2') { const b = e.querySelector('button'); g = { t: tx(e.querySelector('.nm')), n: tx(e.querySelector('.n')), open: b ? b.getAttribute('aria-expanded') : null, ids: [] }; o.groups.push(g); }
      else { o.ids.push(e.dataset.id); if (g) g.ids.push(e.dataset.id); else o.groups.push(g = { t: '(none)', n: '', open: null, ids: [e.dataset.id] }); } });
    o.line = o.groups.map(x => (x.open === null ? '' : x.t + ': ') + x.ids.join(' ')).join(' | ');
    o.heads = o.groups.map(x => x.t + '=' + x.n).join(' | ');
    const row = id => { const r = $(id); return !vis(r) ? null : Array.from(r.querySelectorAll('.schip')).map(c => { if (c.classList.contains('clr')) return '[' + tx(c) + ']'; const n = c.querySelector('.n'); return tx(c.querySelector('.b')).slice(0, -tx(n).length) + '=' + tx(n) + (c.getAttribute('aria-pressed') === 'true' ? '*' : ''); }); };
    o.themes = row('#sThemes'); o.cats = row('#sCats'); o.colors = row('#sColors');
    const y0 = $('#sY0'), y1 = $('#sY1');
    o.span = [y0.min, y0.max, y1.min, y1.max].join(); o.y = y0.value + '-' + y1.value; o.say = y0.getAttribute('aria-valuetext') + '/' + y1.getAttribute('aria-valuetext'); o.years = tx($('#sYears')); o.filters = vis($('#sFilters'));
    o.sort = $('#sSort').value; o.sortText = $('#sSort').selectedOptions[0] ? $('#sSort').selectedOptions[0].textContent : null; o.sorts = Array.from($('#sSort').options).map(x => x.textContent).join('、');
    const d = $('[data-act="s-dir"]'), sc = $('[data-act="s-scope"]'), fi = $('[data-act="s-filters"]'), vw = $('[data-act="s-view"]');
    o.dir = d.getAttribute('aria-label'); o.scope = tx(sc) + '/' + sc.getAttribute('aria-pressed'); o.fold = fi.getAttribute('aria-expanded'); o.dot = vis($('.sdot')); o.view = vw.getAttribute('aria-label'); o.grid = !!$('#sResults .sgrid:not(.list)'); o.list = !!$('#sResults .sgrid.list');
    o.status = tx($('#sStatus')); o.retry = Array.from(document.querySelectorAll('[data-act="s-retry"]')).filter(vis).length;
    const pg = $('#sResults [data-act="s-page"]'); o.page = vis(pg) ? tx(pg) : null; o.foot = tx($('#sResults .sfoot')) || ''; o.empty = tx($('#sResults .empty h2')); o.busy = $('#sResults').getAttribute('aria-busy') === 'true';
    o.links = Array.from(document.querySelectorAll('#sResults .empty a')).map(e => tx(e) + '→' + e.getAttribute('href')).join('|'); o.clear = Array.from(document.querySelectorAll('#sResults [data-act="s-clear"]')).filter(vis).length;
    o.top = Math.round(window.scrollY); o.over = document.documentElement.scrollWidth - document.documentElement.clientWidth; o.x = window.__x; o.len = history.length;
    o.focus = a ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + ']' : '') + (a.dataset && a.dataset.id ? '=' + a.dataset.id : '') : 'none';
    return o; });
  const said = async p => { await later(p, 120); return p.locator('#sr').textContent(); };
  // everything that can be set, in one line: to compare before and after
  const setting = s => J([s.q, s.kind, s.y, s.years, s.themes, s.cats, s.colors, s.sort, s.dir, s.scope, s.filters, s.grid, s.heads, s.page]);

  /* ----- working the page (the header's click waits until a second tap would count as a tap again) ----- */
  const kind = async (p, v) => { await p.click('#sKinds label:has(input[value="' + v + '"])'); await still(p); };
  const sortBy = async (p, label) => { await p.selectOption('#sSort', { label }); await still(p); };
  const press = async (p, act) => { await p.click('[data-act="' + act + '"]'); await still(p); };
  const type = async (p, t) => { await p.fill('#sQ', t); await p.press('#sQ', 'Enter'); await still(p); };
  const years = async (p, a, b) => { await p.evaluate(async v => { const set = (s, x) => { const e = document.querySelector(s); e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    const lo = document.querySelector('#sY0'), hi = document.querySelector('#sY1'); if (v[0] > Number(hi.value)) { set('#sY1', v[1]); set('#sY0', v[0]); } else { set('#sY0', v[0]); set('#sY1', v[1]); } await new Promise(r => setTimeout(r, 300)); }, [a, b]); await still(p); };
  const chip = async (p, row, name) => { await p.locator(row + ' .schip:not(.clr)').filter({ hasText: new RegExp('^\\s*' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[\\d.]+k?\\s*$') }).click(); await still(p); };
  const cell = (p, id) => p.locator('#sResults .cell[data-id="' + id + '"]');
  const store = (p, k) => p.evaluate(key => JSON.parse(localStorage.getItem('mfs.' + key)), k);
  // the card (or its answer) of the number in the address is on the screen: the address changes first, the page a moment later
  const card = p => p.waitForFunction(() => { const h = document.querySelector('#resHead'), q = location.hash.slice(6); let n = q; try { n = decodeURIComponent(q); } catch (e) {} return location.hash.indexOf('#find=') === 0 && document.title.indexOf('查編號 ' + n + '｜') === 0 && !!h && h.getClientRects().length > 0 && !/^查詢「/.test(h.textContent); }, null, { timeout: 20000 });
  const tail = p => p.evaluate(() => Array.from(document.querySelectorAll('#results .actions > *')).map(e => e.textContent.trim()).join('|'));
  const back = async (p, fn) => { await fn(); await p.waitForFunction(() => /^(#search)?$/.test(location.hash) && !document.querySelector('#view-search').hidden, null, { timeout: 10000 }); await still(p); await later(p, 60); return see(p); };      // to the search page, by whatever fn does
  const toSearch = p => back(p, () => p.click('[data-tab="search"]'));
  const shut = async p => { await p.click('#dlgPick .btn.primary'); await p.waitForFunction(() => !document.querySelector('#dlgPick').open && !document.querySelector('#pickList .pick'), null, { timeout: 10000 }); await still(p); };      // the window of all themes, categories or colours

  /* ===== 1. what is read, and when ===== */
  { const p = await open(LARGE, { hash: '#scan', raw: true });
    await p.waitForSelector('#formFind'); await later(p, 300);
    const atScan = seen.slice(); await p.evaluate(() => { location.hash = '#collection'; }); await p.waitForSelector('#view-collection:not([hidden])'); await later(p, 200);
    ok('B reads: nothing of data/browse is read on the scan page or on 收藏', atScan.length === 0 && seen.length === 0, J([atScan, seen]));
    await toSearch(p); await later(p, 200);
    let s = await see(p);
    ok('B reads: opening 搜尋 reads the index, then only the newest years that fill 500 places, newest first', J(seen) === J(['index', 'fig-2026', 'fig-2025']), J(seen));
    ok('B paging: the first 500 are the newest 300 of 2026 and 200 of 2025, in number order', J(s.ids) === J(bigIds('ba', 1, 300).concat(bigIds('bb', 1, 200))), s.ids.length + ' ' + s.ids.slice(0, 3) + ' … ' + s.ids.slice(-2));
    ok('B notes: the first header says 前 500 筆，共 1,120 款, the next one its own 300 款', s.heads === '2026=前 500 筆，共 1,120 款 | 2025=300 款', s.heads);
    ok('B paging: the button under the list says how many are left', s.page === '顯示更多（還有 620 款）', s.page);
    await press(p, 's-page'); s = await see(p);
    ok('B reads: 顯示更多 reads the next files it needs and no more (not the undated one yet)', J(seen) === J(['index', 'fig-2026', 'fig-2025', 'fig-2024', 'fig-2000s']), J(seen));
    ok('B paging: 1,000 are shown now, 120 are left, the note follows', s.ids.length === 1000 && s.page === '顯示更多（還有 120 款）' && s.groups[0].n === '前 1,000 筆，共 1,120 款', J([s.ids.length, s.page, s.heads]));
    ok('B paging: focus goes to the first of the new ones', s.focus === 'A=bb0201', s.focus);
    await press(p, 's-page'); s = await see(p);
    ok('B paging: at the very end every figure is there once, in order, the years 2005 and 2003 of one file are two groups, the undated ones last, and the button is gone', J(s.ids) === J(BIG.map(r => r[0])) && s.page === null &&
      s.heads === '2026=300 款，共 1,120 款 | 2025=300 款 | 2024=300 款 | 2005=120 款 | 2003=80 款 | 年份不明=20 款', J([s.ids.length, s.page, s.heads]));
    ok('B reads: … and the 0 file was the last one read', seen.length === 6 && seen[5] === 'fig-0', J(seen));
    const n = seen.length;
    await type(p, 'item'); await sortBy(p, '名稱'); await press(p, 's-dir'); await years(p, 2005, 2024); await type(p, ''); await sortBy(p, '年份'); await years(p, 1975, 2026);
    await p.click('[data-tab="collection"]'); await later(p, 100); await toSearch(p);
    ok('B reads: text, sorting, years, leaving and coming back read nothing a second time', seen.length === n, J(seen.slice(n)));
    ok('B reads: sets and parts are not read before somebody chooses them', !seen.some(x => /^(set|part)-/.test(x)), J(seen));
    await kind(p, 'set'); const forSets = seen.slice(n);
    ok('B reads: choosing 套組 reads the set files, newest first, the undated one last', forSets[0] === 'set-2026' && J(forSets.slice().sort()) === J(['set-0', 'set-1960s', 'set-2000s', 'set-2011', 'set-2019', 'set-2026']) && forSets[5] === 'set-0', J(forSets));
    const m = seen.length; await kind(p, 'part'); await kind(p, 'set'); await kind(p, 'fig'); await kind(p, 'part');
    ok('B reads: going round the three kinds reads each file once', new Set(seen).size === seen.length && seen.length === m + 5, J(seen));
    const cred = await p.evaluate(() => window.__f.filter(f => /data\/browse\//.test(f[0])));
    ok('B reads: every list file is fetched from this site with credentials: omit', cred.length === seen.length && cred.every(f => f[1] === 'omit' && !/^\w+:|^\/\//.test(f[0])), J(cred.slice(0, 4)));
    await p.done(); }

  { const p = await open(LARGE);
    const first = seen.length;
    await years(p, 2024, 2024); let s = await see(p);
    ok('B reads: the default view with years 2024 to 2024 reads the file of 2024 only', J(seen.slice(first)) === J(['fig-2024']) && s.line === '2024: ' + bigIds('bc', 1, 300).join(' '), J([seen, s.heads]));
    await years(p, 2003, 2024); await type(p, 'item'); s = await see(p);
    ok('B reads: with text, every file that overlaps the years is read, and not the ones outside or the undated one', J(seen.slice(first)) === J(['fig-2024', 'fig-2000s']) && s.heads === '2024=300 款，共 500 款 | 2005=120 款 | 2003=80 款', J([seen, s.heads]));
    await years(p, 2001, 2004); s = await see(p);
    ok('B years: of a file that holds ten years only the chosen ones are listed', s.line === '2003: ' + bigIds('be', 1, 80).join(' '), J([s.years, s.heads, s.ids.length]));
    await years(p, 2002, 2025); const no0 = seen.indexOf('fig-0') < 0; await years(p, 1900, 2100); s = await see(p);
    ok('B reads: the undated file is read for a search only when the whole range is chosen', no0 && seen.indexOf('fig-0') >= 0 && s.groups[0].n === '前 500 筆，共 1,120 款', J([no0, seen, s.years, s.heads]));
    await p.done(); }

  { const p = await open(MANY);
    let s = await see(p);
    ok('B reads: a newest year that fills the 500 by itself is the only file read', J(seen) === J(['index', 'fig-2026']) && s.groups.length === 1 && s.groups[0].n === '前 500 筆，共 542 款' && s.page === '顯示更多（還有 42 款）', J([seen, s.heads, s.page]));
    const rest = manyFiles.slice(1); hold(...rest); most = 0;
    await p.fill('#sQ', 'rare knight'); await p.press('#sQ', 'Enter');
    let a = await asks(p, 6); s = await see(p);
    ok('B reads: a search asks for the other files newest first, four at a time', J(a.slice(2)) === J(rest.slice(0, 4)) && flight === 4, J([a, flight]));
    ok('B status: the progress is said in words, and the old list stays until all files are in', s.status === '讀取目錄資料 1／13…' && s.busy && s.ids.length === 500, J([s.status, s.busy, s.ids.length]));
    free(rest[1]); a = await asks(p, 7); s = await see(p);
    ok('B reads: when one arrives the next one is asked for, still four on the way', a.length === 7 && a[6] === rest[4] && flight === 4 && s.status === '讀取目錄資料 2／13…', J([a, flight, s.status]));
    free(rest[0], rest[2], rest[3], rest[4]); a = await asks(p, 11); s = await see(p);
    ok('B status: the progress counts on, nothing is drawn yet', a.length === 11 && s.status === '讀取目錄資料 6／13…' && s.ids.length === 500, J([a.length, s.status, s.ids.length]));
    free(); await still(p); s = await see(p);
    const want = '2025: mb2025 | 2024: mb2024 | 2023: mb2023 | 2022: mb2022 | 2021: mb2021 | 2020: mb2020 | 2019: mb2019 | 2018: mb2018 | 2017: mb2017 | 2016: mb2016 | 2005: md2005 | 年份不明: mz1';
    ok('B reads: all thirteen in: the answer is complete, in order, whatever order the files came in', s.line === want && s.status === '' && s.retry === 0, J([s.line, s.status]));
    ok('B reads: never more than four on the way, no file asked for twice', most <= 4 && seen.length === 14 && new Set(seen).size === 14, J([most, seen.length]));
    ok('B announce: the number found is said once the answer is there', await said(p) === '找到 12 款人偶', await said(p));
    await p.done(); }

  { const p = await open(SMALL, { hold: ['fig-2019'], raw: true });
    await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length > 0); const a = await asks(p, 7);
    let s = await see(p); await p.evaluate(() => { document.querySelectorAll('#sResults .cell').forEach(c => { c.__first = true; }); });
    ok('B slow file: the newest year is shown while the next one is still on its way, and nothing older is put in between', s.line === '2026: ani001 sw0002 sw0010 sw0010a', J([a, s.line, s.status, s.foot.slice(0, 30)]));
    free(); await still(p); s = await see(p);
    ok('B slow file: the rest is added below in the right order', s.line === '2026: ani001 sw0002 sw0010 sw0010a | 2019: st003 st010 | 2010: cty2 cty10 | 2009: sw0585 | 2001: hp001 | 1978: old002 | 年份不明: gen001 gen002', s.line);
    ok('B slow file: … and what was on the screen is left alone (the same cells, not redrawn)', await p.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).filter(c => c.__first).length) === 4);
    await p.done(); }

  { const p = await open(SMALL, { hold: ['fig-2026'], raw: true });
    await asks(p, 7); let s = await see(p);
    ok('B slow file: when the newest year is the slow one, no older rows are shown that would be pushed down later', s.ids.length === 0 && /^讀取目錄資料/.test(s.status), J([s.line, s.status]));
    free(); await still(p); s = await see(p);
    ok('B slow file: … then everything is there', s.ids.length === FIG.length && s.groups[0].t === '2026' && s.status === '', J([s.heads, s.status]));
    await p.done(); }

  { const p = await open(SMALL, { hold: ['index'], raw: true });
    await asks(p, 1); let s = await see(p);
    ok('B slow index: the page says it is reading, and no list file is asked for before the index is in', s.on && /^讀取目錄資料/.test(s.status) && J(seen) === J(['index']), J([s.status, seen]));
    await p.fill('#sQ', 'will'); await later(p, 300); await p.click('#sKinds label:has(input[value="set"])'); await p.click('#sKinds label:has(input[value="fig"])');
    free(); await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length === 1); await still(p); s = await see(p);
    ok('B slow index: what was typed in the meantime counts as soon as the index is there', s.line === '2019: st003' && s.q === 'will' && s.kind === 'fig', J([s.line, s.q, s.kind]));
    await p.done(); }

  { const p = await open(MANY);
    const rest = manyFiles.slice(1); hold(...rest);
    await p.fill('#sQ', 'common wizard'); await p.press('#sQ', 'Enter'); await asks(p, 6);
    await p.fill('#sQ', 'rare knight 2005'); await p.press('#sQ', 'Enter'); free(...rest.slice(0, 5)); await asks(p, 10); let s = await see(p);
    ok('B typing while files arrive: still waiting for the rest, not a mixture of two searches', /^讀取目錄資料 \d+／13…$/.test(s.status) && s.q === 'rare knight 2005' && !s.ids.some(i => /^mc/.test(i)), J([s.status, s.ids.length]));
    free(); await still(p); s = await see(p);
    ok('B typing while files arrive: the answer is that of the newest text', s.line === '2005: md2005' && new Set(seen).size === seen.length, J([s.line, seen.length]));
    await p.done(); }

  { const p = await open(MANY);
    const rest = manyFiles.slice(1); hold(...rest);
    await p.fill('#sQ', 'rare knight'); await p.press('#sQ', 'Enter'); await asks(p, 6);
    await p.fill('#sQ', ''); await p.press('#sQ', 'Enter'); await still(p); let s = await see(p);
    ok('B typing while files arrive: emptying the box shows the plain list at once, without waiting for the files of the old search', s.ids.length === 500 && s.status === '' && s.groups[0].t === '2026', J([s.ids.length, s.status, s.heads]));
    const n = seen.length; free(); await later(p, 300); s = await see(p);
    ok('B typing while files arrive: files nobody needs any more are not asked for, and the late ones do not disturb the list', seen.length === n && s.ids.length === 500 && s.heads === '2026=前 500 筆，共 542 款', J([n, seen.length, s.heads]));
    await p.fill('#sQ', 'rare knight'); await p.press('#sQ', 'Enter'); await p.click('#sKinds label:has(input[value="part"])'); await still(p); await type(p, 'brick'); s = await see(p);
    ok('B typing while files arrive: another kind shows its own answer', s.kind === 'part' && s.line === '1979: 3001', J([s.kind, s.line]));
    await p.done(); }

  { const p = await open(SMALL, { raw: true, before: async (x, pg) => { await pg.clock.install({ time: new Date('2026-12-27T10:00:00+08:00') }); } });
    await p.clock.runFor(1000); await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length === 13); await p.clock.runFor(1000);
    const n = () => p.locator('#sResults .cell').count();
    await p.clock.pauseAt(new Date('2026-12-27T11:00:00+08:00'));
    await p.locator('#sQ').pressSequentially('wi'); await p.clock.runFor(150); await p.locator('#sQ').pressSequentially('ll'); await p.clock.runFor(150); const before = await n(); await p.clock.runFor(100); await p.waitForTimeout(50); await p.clock.runFor(200); const after = await n();
    ok('B box: the list follows about 200 ms after the last key, each key starts the wait anew', before === 13 && after === 1, J([before, after]));
    await p.fill('#sQ', 'wizard'); await p.press('#sQ', 'Enter'); const at = await see(p); await p.clock.runFor(400);
    ok('B box: Enter applies at once and does not load the page again', at.ids.length === 0 && at.q === 'wizard' && p.net.filter(u => u.split(/[?#]/)[0] === URL0).length === 1 && p.url().indexOf('?') < 0, J([at.ids, at.q, p.url(), p.net.filter(u => u.split(/[?#]/)[0] === URL0)]));
    await p.done(); }

  /* ===== 2. sorting: each choice of each kind, both directions ===== */
  { // the figures below have a parts checklist on this device: 3 of 5, 2 of 4, 2 of 2, 2 of 4, 1 of 5
    const build = { sw0002: { 'a|1': 2, 'b|1': 1 }, st003: { 'q3001|4': 2 }, cty10: { 'a|1': 1, 'b|1': 1 }, hp001: { 'a|1': 2 }, sw0585: { 'c|1': 1 } };
    const p = await open(SMALL, { store: { build } });
    const Y = '2026: ani001 sw0002 sw0010 sw0010a | 2019: st003 st010 | 2010: cty2 cty10 | 2009: sw0585 | 2001: hp001 | 1978: old002 | 年份不明: gen001 gen002';
    // [label, first press (its natural direction), after the direction button]; ties stay newest first, then by number, in both directions
    const want = {
      fig: [
        ['年份', Y, '1978: old002 | 2001: hp001 | 2009: sw0585 | 2010: cty2 cty10 | 2019: st003 st010 | 2026: ani001 sw0002 sw0010 sw0010a | 年份不明: gen001 gen002'],
        ['主題', 'Animal Crossing: ani001 | City: gen001 cty2 | City Extra: cty10 | Harry Potter: hp001 | Star Wars: sw0010a sw0010 sw0002 sw0585 | Stranger Things: st003 st010 | 主題不明: old002 gen002', null],
        ['零件數', 'sw0002 st010 sw0585 sw0010 sw0010a st003 cty2 hp001 ani001 gen002 cty10 gen001 old002', 'old002 gen001 cty10 ani001 gen002 sw0010 sw0010a st003 cty2 hp001 sw0002 st010 sw0585'],
        ['已有零件數', 'sw0002 st003 cty10 hp001 sw0585 ani001 sw0010 sw0010a st010 cty2 old002 gen001 gen002', 'ani001 sw0010 sw0010a st010 cty2 old002 gen001 gen002 sw0585 st003 cty10 hp001 sw0002'],
        ['已有零件比例', 'cty10 sw0002 st003 hp001 sw0585 ani001 sw0010 sw0010a st010 cty2 old002 gen001 gen002', 'ani001 sw0010 sw0010a st010 cty2 old002 gen001 gen002 sw0585 st003 hp001 sw0002 cty10'],
        ['名稱', 'sw0010 sw0002 sw0585 sw0010a ani001 gen002 gen001 hp001 st010 cty2 cty10 st003 old002', 'old002 st003 cty10 cty2 st010 hp001 gen001 ani001 gen002 sw0010a sw0585 sw0002 sw0010'],
        ['編號', 'ani001 cty2 cty10 gen001 gen002 hp001 old002 st003 st010 sw0002 sw0010 sw0010a sw0585', 'sw0585 sw0010a sw0010 sw0002 st010 st003 old002 hp001 gen002 gen001 cty10 cty2 ani001'],
        ['出現套組數', 'sw0010 sw0585 sw0002 cty2 cty10 hp001 ani001 sw0010a st003 st010 old002 gen001 gen002', 'old002 gen001 gen002 ani001 sw0010a st003 st010 cty2 cty10 hp001 sw0002 sw0585 sw0010']],
      set: [
        ['年份', '2026: 10-1 375-2 10188-1 | 2019: 75810-1 | 2011: col04-10 col04-11 | 2005: 8-2 8-10 | 1965: 700-1 | 年份不明: k34-1', '1965: 700-1 | 2005: 8-2 8-10 | 2011: col04-10 col04-11 | 2019: 75810-1 | 2026: 10-1 375-2 10188-1 | 年份不明: k34-1'],
        ['主題', 'Basic: 8-10 | Castle: 375-2 | City: 10-1 k34-1 | Collectible Minifigures: col04-10 col04-11 | Star Wars: 10188-1 | Stranger Things: 75810-1 | Town: 8-2 | 主題不明: 700-1', null],
        ['零件數', '10188-1 75810-1 375-2 8-2 8-10 k34-1 10-1 col04-10 col04-11 700-1', '700-1 col04-10 col04-11 10-1 k34-1 8-2 8-10 375-2 75810-1 10188-1'],
        ['人偶數', '10188-1 375-2 75810-1 k34-1 10-1 col04-10 col04-11 8-2 8-10 700-1', '8-2 8-10 700-1 10-1 col04-10 col04-11 k34-1 75810-1 375-2 10188-1'],
        ['名稱', '8-2 8-10 10188-1 700-1 col04-11 col04-10 10-1 75810-1 k34-1 375-2', '375-2 k34-1 75810-1 10-1 col04-10 col04-11 700-1 10188-1 8-10 8-2'],
        ['編號', '8-2 8-10 10-1 375-2 700-1 10188-1 75810-1 col04-10 col04-11 k34-1', 'k34-1 col04-11 col04-10 75810-1 10188-1 700-1 375-2 10-1 8-10 8-2']],
      part: [
        ['年份', '2026: 3070pr1 11000 | 2019: 973c28h02pr4830 | 2005: 32062 | 1979: 3001 | 1978: 3626BPR0001 | 年份不明: x9', '1978: 3626BPR0001 | 1979: 3001 | 2005: 32062 | 2019: 973c28h02pr4830 | 2026: 3070pr1 11000 | 年份不明: x9'],
        ['分類', 'Bricks: 3001 | Minifig Heads: 3626BPR0001 | Minifig Upper Body / Torso: 973c28h02pr4830 | Plates: 11000 | Technic Axles: 32062 | Tiles Printed: 3070pr1 | 分類不明: x9', null],
        ['顏色數', '3001 32062 11000 3070pr1 973c28h02pr4830 3626BPR0001 x9', 'x9 3070pr1 973c28h02pr4830 3626BPR0001 11000 32062 3001'],
        ['出現套組數', '3001 32062 973c28h02pr4830 11000 3070pr1 3626BPR0001 x9', 'x9 3070pr1 3626BPR0001 11000 973c28h02pr4830 32062 3001'],
        ['名稱', '32062 3001 3626BPR0001 x9 11000 3070pr1 973c28h02pr4830', '973c28h02pr4830 3070pr1 11000 x9 3626BPR0001 3001 32062'],
        ['編號', '973c28h02pr4830 3001 3070pr1 3626BPR0001 11000 32062 x9', 'x9 32062 11000 3626BPR0001 3070pr1 3001 973c28h02pr4830']] };
    const NAMES = { fig: '人偶', set: '套組', part: '零件' }, DIRS = {};
    for (const k of ['fig', 'set', 'part']) {
      await kind(p, k); let s = await see(p);
      ok('B order: ' + NAMES[k] + ' offer their own choices in the agreed order, 年份 chosen at first, no price among them', s.sorts === want[k].map(w => w[0]).join('、') && s.sortText === '年份' && s.dir === '由新到舊', J([s.sorts, s.sortText, s.dir]));
      for (const w of want[k]) {
        if (w[0] !== '年份') await sortBy(p, w[0]);
        s = await see(p); const d1 = s.dir;
        ok('B order: ' + NAMES[k] + ' by ' + w[0], s.line === w[1], s.line);
        await press(p, 's-dir'); s = await see(p);
        // 主題 and 分類 turned round: the groups turn round, those without one stay last; inside a group only who belongs there is pinned
        const g = x => x.split(' | ').map(t => { const a = t.lastIndexOf(': '); return t.slice(0, a) + ': ' + t.slice(a + 2).split(' ').sort().join(' '); });
        const turned = w[2] === null ? J(g(s.line)) === J(g(w[1]).slice(0, -1).reverse().concat(g(w[1]).slice(-1))) : s.line === w[2];
        ok('B order: ' + NAMES[k] + ' by ' + w[0] + ', turned round', turned, s.line);
        DIRS[k + w[0]] = [d1, s.dir];
      } }
    ok('B order: the direction button says the current order in words and changes them with every press', Object.keys(DIRS).every(k => DIRS[k][0] && DIRS[k][1] && DIRS[k][0] !== DIRS[k][1]) && DIRS['fig年份'].join('/') === '由新到舊/由舊到新', J(DIRS));
    await kind(p, 'fig'); await sortBy(p, '名稱'); await press(p, 's-dir'); await sortBy(p, '編號'); let s = await see(p);
    ok('B order: another choice starts in its own natural direction again', s.line === want.fig[6][1], J([s.dir, s.line]));
    const plain = s.groups; await sortBy(p, '年份'); s = await see(p);
    ok('B order: 年份 and 主題 have groups that fold, the other choices one heading that does not', plain.length === 1 && plain[0].open === null && s.groups.length === 7 && s.groups.every(g => g.open === 'true'), J([plain.map(g => [g.t, g.open]), s.groups.map(g => g.open)]));
    ok('B order: back to 年份 gives the list of the start', s.line === Y && s.dir === '由新到舊', J([s.dir, s.line]));
    await p.done(); }

  { // Inside a year, sets and parts without a picture come after the others. The files are written in that order and the page keeps it
    const set = [['7-1', '', 'P one', 2026, 'City', 4, 1, pic('7-1')], ['30-1', '', 'P three', 2026, 'City', 4, 1, pic('30-1')], ['8-1', '', 'P two', 2026, 'City', 4, 1, ''], ['20-1', '', 'P four', 2026, 'City', 4, 1, ''], ['9-1', '', 'P five', 2020, 'City', 4, 1, pic('9-1')], ['5-1', '', 'P six', 2020, 'City', 4, 1, '']];
    const p = await open(site(FIG, set, PART)); await kind(p, 'set'); let s = await see(p); const down = s.line; await press(p, 's-dir'); s = await see(p);
    ok('B order: inside a year the page keeps the order of the file (there, sets and parts without a picture stand last), in both directions', down === '2026: 7-1 30-1 8-1 20-1 | 2020: 9-1 5-1' && s.line === '2020: 9-1 5-1 | 2026: 7-1 30-1 8-1 20-1', J([down, s.line]));
    await sortBy(p, '編號'); s = await see(p); ok('B order: … by 編號 the picture does not matter', s.line === '5-1 7-1 8-1 9-1 20-1 30-1', s.line);
    await p.done(); }

  /* ===== 3. years ===== */
  { const p = await open(SMALL);
    let s = await see(p);
    ok('B years: at the start the whole range 1978 to 2026 is chosen and nothing is written under it', s.span === '1978,2026,1978,2026' && s.y === '1978-2026' && s.years === '' && s.say === '1978 年/2026 年', J([s.span, s.y, s.years, s.say]));
    const lab = await p.evaluate(() => { const h = document.querySelector('#sHist'), b = Array.from(h.children).map(e => e.getBoundingClientRect().height); return { n: b.length, tall: b.indexOf(Math.max(...b)), h2019: b[2019 - 1978], h2026: b[48], h1990: b[12], on: h.querySelectorAll('.on').length, l0: document.querySelector('#sY0').getAttribute('aria-label'), l1: document.querySelector('#sY1').getAttribute('aria-label') }; });
    ok('B years: one bar per year from the first to the last, as high as the year has rows', lab.n === 49 && lab.tall === 48 && Math.abs(lab.h2019 / lab.h2026 - 0.5) < 0.08 && lab.h1990 < lab.h2019 / 2 && lab.on === 49, J(lab));
    ok('B years: the handles are called 最早年份 and 最晚年份', lab.l0 === '最早年份' && lab.l1 === '最晚年份', J([lab.l0, lab.l1]));
    await years(p, 2009, 2019); s = await see(p);
    ok('B years: a narrower range lists those years only; rows without a year are left out', s.line === '2019: st003 st010 | 2010: cty2 cty10 | 2009: sw0585' && s.heads === '2019=2 款，共 5 款 | 2010=2 款 | 2009=1 款', J([s.line, s.heads]));
    ok('B years: the chosen range is written out and said', s.years === '2009–2019' && s.say === '2009 年/2019 年' && await p.locator('#sHist .on').count() === 11, J([s.years, s.say, await p.locator('#sHist .on').count()]));
    ok('B announce: a changed range is announced with its count', await said(p) === '找到 5 款人偶', await said(p));
    await years(p, 2019, 2019); s = await see(p);
    ok('B years: a single year works and is written once', s.line === '2019: st003 st010' && s.years === '2019', J([s.line, s.years]));
    await years(p, 1980, 2000); s = await see(p);
    ok('B years: a range with nothing in it says so and offers to clear', s.ids.length === 0 && /找不到/.test(s.empty) && s.clear === 1, J([s.empty, s.clear]));
    await years(p, 1978, 2025); const a = await see(p); await years(p, 1979, 2026); const b = await see(p);
    ok('B years: one year less at either end leaves the undated rows out', a.line.indexOf('gen001') < 0 && b.line.indexOf('gen001') < 0 && a.ids.length === 7 && b.ids.length === 10, J([a.line, b.line]));
    // the handles cannot cross
    await years(p, 2009, 2019); await p.evaluate(async () => { const e = document.querySelector('#sY0'); e.value = 2024; e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 300)); }); await still(p); const x1 = await see(p);
    await p.evaluate(async () => { const e = document.querySelector('#sY1'); e.value = 1990; e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 300)); }); await still(p); const x2 = await see(p);
    ok('B years: the handles cannot cross', x1.y === '2019-2019' && x2.y === '2019-2019' && x2.line === '2019: st003 st010', J([x1.y, x2.y, x2.line]));
    // keyboard
    await years(p, 1978, 2026); await p.focus('#sY0'); await p.keyboard.press('ArrowRight'); await later(p, 300); await still(p); const k1 = await see(p);
    await p.keyboard.press('End'); await later(p, 300); await still(p); const k2 = await see(p); await p.keyboard.press('Home'); await later(p, 300); await still(p); const k3 = await see(p);
    ok('B years: arrow keys, End and Home move a handle, and the focus stays on it', k1.y === '1979-2026' && k1.focus === 'INPUT#sY0' && k2.line === '2026: ani001 sw0002 sw0010 sw0010a' && k3.years === '' && k3.ids.length === 13 && k3.focus === 'INPUT#sY0', J([k1.y, k2.line, k3.years, k3.focus]));
    // mouse: drag the left handle to the middle of the strip
    const box = await p.evaluate(() => { const t = document.querySelector('#sRange').getBoundingClientRect(); return [t.left, t.top + t.height / 2, t.width]; });
    await p.waitForTimeout(400); await p.mouse.move(box[0] + 12, box[1]); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(box[0] + 12 + (box[2] / 2 - 12) * i / 8, box[1]); const during = await see(p); await p.mouse.up(); await later(p, 60); await still(p); s = await see(p);
    ok('B years: a drag moves the nearest handle; the list follows when the handle is let go', during.years === '2002–2026' && during.ids.length === 13 && s.years === '2002–2026' && s.line.indexOf('hp001') < 0 && s.ids.length === 9, J([during.years, during.ids.length, s.years, s.line]));
    // each kind has its own years; parts go by their first year
    await kind(p, 'part'); s = await see(p);
    ok('B years: parts have their own range, untouched by the figures\' one', s.y === '1978-2026' && s.years === '' && s.ids.length === 7, J([s.y, s.years, s.ids]));
    const g = await p.evaluate(() => document.querySelector('#sYearBox').getAttribute('aria-labelledby').split(' ').map(i => document.getElementById(i).textContent).join(' '));
    ok('B years: for parts the label says 首次出現年份', g === '首次出現年份', g);
    await years(p, 2006, 2026); s = await see(p);
    ok('B years: a part counts in its first year only (one of 2005 to 2026 is not in 2006 to 2026)', s.line === '2026: 3070pr1 11000 | 2019: 973c28h02pr4830', s.line);
    await kind(p, 'fig'); s = await see(p);
    ok('B years: back at the figures their range is still there', s.years === '2002–2026' && s.ids.length === 9, J([s.years, s.ids.length]));
    await p.done(); }

  /* ===== 4. themes, categories, colours ===== */
  { // thirteen top-level themes; the counts on the chips come from the index
    const files = site(FIG, SET, PART), T = files['browse/index.json'].fig;
    T.themes = [['Animal Crossing', 40], ['Castle', 1000], ['City', 385], ['City / Fire', 200], ['City / Police', 100], ['City Extra', 7], ['Friends', 999], ['Harry Potter', 300], ['Ninjago', 640], ['Pirates', 88], ['Space', 120], ['Star Wars', 1000], ['Star Wars / Episode I', 1700], ['Star Wars / Episode V', 1000],
      ['Star Wars / The Clone Wars', 100], ['Stranger Things', 9], ['Technic', 50], ['Town', 77]];
    const p = await open(files); let s = await see(p);
    ok('B chips: the ten biggest top-level themes, their sub-themes counted in, biggest first, counts written short', J(s.themes) === J(['Star Wars=3.8k', 'Castle=1k', 'Friends=999', 'City=685', 'Ninjago=640', 'Harry Potter=300', 'Space=120', 'Pirates=88', 'Town=77', 'Technic=50']), J(s.themes));
    ok('B chips: figures have one row of chips, no categories and no colours', s.cats === null && s.colors === null, J([s.cats, s.colors]));
    await chip(p, '#sThemes', 'City'); s = await see(p);
    ok('B themes: a chip lists the theme and everything under it, but not a theme that only starts with the same word (City Extra)', s.line === '2010: cty2 | 年份不明: gen001', s.line);
    ok('B chips: the chosen chip is marked, and a 清除 chip stands first in the row', s.themes[0] === '[清除]' && s.themes.filter(t => /\*$/.test(t)).join() === 'City=685*' && s.themes.length === 11, J(s.themes));
    await chip(p, '#sThemes', 'Star Wars'); s = await see(p);
    ok('B themes: several at once: either of them counts', s.line === '2026: sw0002 sw0010 sw0010a | 2010: cty2 | 2009: sw0585 | 年份不明: gen001', s.line);
    await type(p, 'o'); await years(p, 2009, 2026); s = await see(p);
    ok('B filters: themes, text and years narrow the list together', s.line === '2026: sw0002 sw0010a | 2010: cty2 | 2009: sw0585', s.line);
    await type(p, ''); await years(p, 1978, 2026); await chip(p, '#sThemes', 'City'); s = await see(p);
    ok('B themes: a second press takes the chip back', s.line === '2026: sw0002 sw0010 sw0010a | 2009: sw0585', s.line);
    await p.click('#sThemes .clr'); await still(p); s = await see(p);
    ok('B chips: 清除 empties the row and goes away', s.ids.length === 13 && s.themes.length === 10 && !s.themes.some(t => /\*$|清除/.test(t)), J(s.themes));
    // the window with all of them
    await p.click('[data-act="s-more"][data-which="theme"]'); await p.waitForSelector('#dlgPick[open]');
    const list = () => p.evaluate(() => Array.from(document.querySelectorAll('#pickList .pick')).filter(e => e.getClientRects().length).map(e => e.querySelector('.nm').textContent + '=' + e.querySelector('.n').textContent + (e.querySelector('input').checked ? '*' : '')));
    let l = await list();
    ok('B window: 搜尋主題 opens all top-level themes with their sub-themes under them, A to Z, with full counts', J(l) === J(['Animal Crossing=40', 'Castle=1,000', 'City=685', 'Fire=200', 'Police=100', 'City Extra=7', 'Friends=999', 'Harry Potter=300', 'Ninjago=640', 'Pirates=88', 'Space=120', 'Star Wars=3,800', 'Episode I=1,700', 'Episode V=1,000', 'The Clone Wars=100', 'Stranger Things=9', 'Technic=50', 'Town=77']), J(l));
    await p.fill('#pickQ', 'epi'); l = await list();
    ok('B window: the box narrows the list; a sub-theme is shown with the theme it belongs to', J(l) === J(['Star Wars=3,800', 'Episode I=1,700', 'Episode V=1,000']), J(l));
    await p.fill('#pickQ', 'zzz'); l = await list();
    ok('B window: with nothing like it the window says so', l.length === 0 && /沒有/.test(await p.locator('#pickList').innerText()), J([l, await p.locator('#pickList').innerText()]));
    await p.fill('#pickQ', ''); const box = n => p.locator('#pickList .pick').filter({ has: p.locator('.nm', { hasText: new RegExp('^' + n + '$') }) });
    await box('Police').click(); await box('Stranger Things').click(); await box('Episode V').click(); l = await list();
    ok('B window: each line is a checkbox and several can be on', l.filter(t => /\*$/.test(t)).join() === 'Police=100*,Episode V=1,000*,Stranger Things=9*', J(l.filter(t => /\*$/.test(t))));
    await shut(p); s = await see(p);
    ok('B themes: sub-themes chosen in the window filter the list exactly', s.line === '2026: sw0002 | 2019: st003 st010 | 2010: cty2', s.line);
    ok('B chips: chosen ones that are not among the ten stand at the front of the row', s.themes[0] === '[清除]' && J(s.themes.slice(1, 4).sort()) === J(['City / Police=100*', 'Star Wars / Episode V=1k*', 'Stranger Things=9*']) && s.themes.length === 14, J(s.themes));
    await kind(p, 'set'); let o = await see(p); await kind(p, 'fig'); s = await see(p);
    ok('B filters: the themes of the figures do not touch the sets, and are there when one comes back', o.ids.length === SET.length && !o.themes.some(t => /\*$/.test(t)) && s.line === '2026: sw0002 | 2019: st003 st010 | 2010: cty2', J([o.themes, s.line]));
    await p.click('[data-act="s-more"][data-which="theme"]'); await p.waitForSelector('#dlgPick[open]'); l = await list();
    ok('B window: opened again it shows what is chosen', l.filter(t => /\*$/.test(t)).length === 3, J(l.filter(t => /\*$/.test(t))));
    await p.keyboard.press('Escape'); await p.waitForSelector('#dlgPick:not([open])', { state: 'attached' }); await still(p); s = await see(p);
    ok('B window: Escape closes it, nothing changes', s.line === '2026: sw0002 | 2019: st003 st010 | 2010: cty2', s.line);
    await p.done(); }

  { const p = await open(SMALL); await kind(p, 'part'); let s = await see(p);
    ok('B chips: parts have a row of categories and a row of colours, no themes', s.themes === null && s.cats.length === 6 && s.cats.indexOf('Minifig Upper Body / Torso=1') >= 0 && J(s.colors) === J(['Red=4', 'Black=3', 'White=3', 'Dark Bluish Gray=2', '不分顏色=1']), J([s.themes, s.cats, s.colors]));
    await chip(p, '#sCats', 'Minifig Upper Body / Torso'); s = await see(p);
    ok('B categories: a name with a slash in it is one category, not a theme path', s.line === '2019: 973c28h02pr4830', s.line);
    await chip(p, '#sCats', 'Bricks'); s = await see(p);
    ok('B categories: several at once: either of them counts', s.line === '2019: 973c28h02pr4830 | 1979: 3001', s.line);
    await p.click('#sCats .clr'); await still(p); await chip(p, '#sColors', 'White'); s = await see(p);
    ok('B colours: a part counts when it comes in the colour', s.line === '2026: 3070pr1 11000 | 1979: 3001', s.line);
    const src = await p.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).map(c => { const i = c.querySelector('img'); return i ? i.getAttribute('src') : ''; }));
    ok('B colours: the pictures show the parts in the chosen colour', J(src) === J([small('parts/photos/15/3070pr1-15-' + UUID + '.jpg'), RB + 'parts/elements/300012.jpg', small('parts/ldraw/15/3001.png')]), J(src));
    await chip(p, '#sColors', 'Dark Bluish Gray'); s = await see(p);
    ok('B colours: several at once: either of them counts', s.line === '2026: 3070pr1 11000 | 2005: 32062 | 1979: 3001', s.line);
    await chip(p, '#sCats', 'Bricks'); s = await see(p);
    ok('B filters: category and colours narrow the list together', s.line === '1979: 3001' && s.cats[0] === '[清除]' && s.colors[0] === '[清除]', J([s.line, s.cats[0], s.colors[0]]));
    await p.click('#sColors .clr'); await still(p); s = await see(p);
    ok('B chips: 清除 of the colour row leaves the categories alone', s.line === '1979: 3001' && s.cats.indexOf('Bricks=1*') > 0 && s.colors.indexOf('[清除]') < 0, J([s.cats, s.colors]));
    await p.click('#sCats .clr'); await still(p); await chip(p, '#sColors', '不分顏色'); s = await see(p);
    ok('B colours: 不分顏色 is a colour like the others', s.line === '1979: 3001', s.line);
    await p.click('[data-act="s-more"][data-which="color"]'); await p.waitForSelector('#dlgPick[open]');
    const hues = await p.evaluate(() => Array.from(document.querySelectorAll('#pickList .pick')).map(e => { const d = e.querySelector('.dot'); return e.querySelector('.nm').textContent + ' ' + (d ? getComputedStyle(d).backgroundColor : '-') + (e.querySelector('input').checked ? '*' : ''); }).sort());
    ok('B window: 搜尋顏色 lists every colour with a dot in its rgb', J(hues) === J(['Black rgb(5, 19, 29)', 'Dark Bluish Gray rgb(108, 110, 104)', 'Red rgb(201, 26, 9)', 'White rgb(255, 255, 255)', '不分顏色 rgb(5, 19, 29)*'].sort()), J(hues));
    await p.click('[data-act="pick-none"]'); await shut(p); s = await see(p);
    ok('B window: 全部不選 takes them all off', s.ids.length === 7 && !s.colors.some(c => /\*$/.test(c)), J([s.ids.length, s.colors]));
    await p.click('[data-act="s-more"][data-which="cat"]'); await p.waitForSelector('#dlgPick[open]'); const cats = await p.evaluate(() => Array.from(document.querySelectorAll('#pickList .pick .nm')).map(e => e.textContent));
    ok('B window: 搜尋分類 lists every category, A to Z', J(cats) === J(['Bricks', 'Minifig Heads', 'Minifig Upper Body / Torso', 'Plates', 'Technic Axles', 'Tiles Printed']), J(cats));
    await p.done(); }

  /* ===== 5. 目錄 / 收藏 ===== */
  { const row = (type, id, qty, name) => ({ id, type, name: name || id, qty, cond: 'U' });
    const collection = [row('fig', 'sw0002', 2), row('fig', 'sw585', 3), row('fig', '3001', 1), row('fig', 'nothere1', 1), row('set', '75810', 1), row('set', '8804-10', 4), row('part', '3001', 7), row('part', '3626bpr0001', 2), row('other', 'st003', 1)];
    const p = await open(SMALL, { store: { collection } });
    const badges = () => p.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).filter(c => c.querySelector('.own')).map(c => c.dataset.id + '=' + c.querySelector('.own').textContent).join(' '));
    let s = await see(p);
    ok('B scope: at the start the whole catalogue is listed (目錄)', s.scope === '目錄/false' && s.ids.length === 13, J([s.scope, s.ids.length]));
    ok('B badge: figures in the collection carry their number, also when they were saved under another spelling (sw585)', await badges() === 'sw0002=2 sw0585=3', await badges());
    await press(p, 's-scope'); s = await see(p);
    ok('B scope: 收藏 lists only what is in the collection, of this kind, and only what the catalogue has', s.scope === '收藏/true' && s.line === '2026: sw0002 | 2009: sw0585' && s.heads === '2026=1 款，共 2 款 | 2009=1 款', J([s.scope, s.heads, s.line]));
    ok('B announce: … and says how many', await said(p) === '找到 2 款人偶', await said(p));
    await kind(p, 'set'); s = await see(p);
    ok('B scope: it stays on for the other kinds; sets are found under 75810 and under their other number 8804-10', s.scope === '收藏/true' && s.line === '2019: 75810-1 | 2011: col04-10' && await badges() === '75810-1=1 col04-10=4', J([s.scope, s.line, await badges()]));
    await kind(p, 'part'); s = await see(p);
    ok('B scope: parts are compared without regard to case', s.line === '1979: 3001 | 1978: 3626BPR0001' && await badges() === '3001=7 3626BPR0001=2', J([s.line, await badges()]));
    await type(p, 'head'); s = await see(p); await type(p, 'zeppelin'); const none = await see(p);
    ok('B scope: text narrows the collection further', s.line === '1978: 3626BPR0001' && none.ids.length === 0 && !!none.empty, J([s.line, none.empty]));
    await p.click('#sResults [data-act="s-clear"]'); await still(p); s = await see(p);
    ok('B clear: 清除篩選 under an empty list goes back to the whole catalogue and empties the box', s.q === '' && s.scope === '目錄/false' && s.ids.length === 7, J([s.q, s.scope, s.ids.length]));
    await p.done(); }

  { const p = await open(SMALL); await press(p, 's-scope'); const s = await see(p);
    ok('B scope: with an empty collection 收藏 says that nothing was found', s.ids.length === 0 && /找不到/.test(s.empty) && s.scope === '收藏/true', J([s.empty, s.foot]));
    await press(p, 's-scope'); const t = await see(p); ok('B scope: a second press brings the catalogue back', t.scope === '目錄/false' && t.ids.length === 13, J([t.scope, t.ids.length]));
    await p.done(); }

  /* ===== 6. the filter block and the way back to the start ===== */
  { const p = await open(SMALL); let s = await see(p);
    ok('B filters: the block is open at the start, 清單 is offered while the grid is on', s.filters && s.fold === 'true' && !s.dot && s.grid && /清單/.test(s.view), J([s.filters, s.fold, s.dot, s.view]));
    await press(p, 's-filters'); s = await see(p); const plain = s.dot; await press(p, 's-filters'); await chip(p, '#sThemes', 'Star Wars'); await press(p, 's-filters'); s = await see(p);
    ok('B filters: folded away it keeps working, with a dot only while something in it is chosen', !plain && !s.filters && s.fold === 'false' && s.dot && s.line === '2026: sw0002 sw0010 sw0010a | 2009: sw0585', J([plain, s.filters, s.fold, s.dot, s.line]));
    await press(p, 's-filters'); s = await see(p); ok('B filters: unfolded again the choice is still there', s.filters && !s.dot && s.themes.indexOf('Star Wars=4*') > 0, J([s.filters, s.dot, s.themes]));
    await years(p, 1980, 2000); await type(p, 'zz9999'); s = await see(p);
    ok('B nothing found: a text that looks like a number gets a link to the number look-up', /找不到/.test(s.empty) && /→#find=zz9999$/.test(s.links), J([s.empty, s.links]));
    await p.click('#sResults [data-act="s-clear"]'); await still(p); s = await see(p);
    ok('B clear: 清除篩選 takes text, years and chips back and lists everything', s.q === '' && s.years === '' && s.ids.length === 13 && !s.themes.some(t => /\*$/.test(t)) && s.y === '1978-2026', J([s.q, s.years, s.ids.length, s.themes]));
    await type(p, 'no such name'); s = await see(p);
    ok('B nothing found: words get no number link, but a way to clear', s.links === '' && s.clear === 1 && /人偶/.test(s.empty), J([s.links, s.clear, s.empty]));
    ok('B announce: nothing found is said too', /找不到/.test(await said(p)), await said(p));
    await p.done(); }

  /* ===== 7. text ===== */
  { const p = await open(SMALL);
    const q = async (t, want, name) => { await type(p, t); const s = await see(p); ok('B text: ' + name, s.line === want, J([t, s.line])); return s; };
    await q('will', '2019: st003', 'a part of a name, small letters');
    await q('BYERS will', '2019: st003', 'every word has to be there, in any order and any case');
    await q('will fox', '', 'words of two different figures find nothing');
    await q('trooper sw05', '2009: sw0585', 'a word of the name and a piece of the number together');
    await q('  mike \u3000  wheeler ', '2019: st010', 'spaces before, after and between, also full-width ones, do not matter');
    await q('ｗｉｌｌ　ｂｙｅｒｓ', '2019: st003', 'full-width letters');
    await q('emile', '2026: sw0010a', 'a name with an accent is found without it');
    await q('ÉMILE', '2026: sw0010a', '… with it, in capitals');
    await q('E\u0301mile', '2026: sw0010a', '… and with the accent typed as a character of its own');
    await q('fox', '2026: ani001 | 年份不明: gen002', 'undated rows are searched too');
    await q('.*', '', 'signs mean themselves, not patterns');
    await q('501st legion', '2009: sw0585', 'digits inside a name');
    await q('<b>"\'&\\', '', 'quotes, tags and backslashes are only text');
    let s = await see(p); ok('B text: … and the empty answer shows them as text', s.x === undefined && await p.locator('#sResults b').count() === 0 && s.q === '<b>"\'&\\', J([s.q, s.empty]));
    s = await q('   ', '2026: ani001 sw0002 sw0010 sw0010a | 2019: st003 st010 | 2010: cty2 cty10 | 2009: sw0585 | 2001: hp001 | 1978: old002 | 年份不明: gen001 gen002', 'blanks only are no search');
    // the whole text is a number
    s = await q('sw0010', '編號相符: sw0010 | 2026: sw0010a', 'a whole number is listed first in a group of its own, 編號相符, the longer ones after it');
    ok('B text: 編號相符 says how many are exact and how many there are in all', /1 款/.test(s.groups[0].n) && /共 2 款/.test(s.groups[0].n) && s.groups[1].n === '1 款', s.heads);
    await q('sw585', '編號相符: sw0585', 'another spelling of the number: sw585 is sw0585');
    await q('SW0585', '編號相符: sw0585', '… in capitals');
    await q('ｓｗ５８５', '編號相符: sw0585', '… in full-width letters');
    await q('sw 0585', '2009: sw0585', '… with a space in it is still found');
    await q('st3', '編號相符: st003', 'st3 is st003');
    await q('sw001', '2026: sw0010 sw0010a', 'the beginning of numbers is not a number of its own (no 編號相符)');
    await type(p, 'sw0010'); await sortBy(p, '名稱'); s = await see(p);
    ok('B text: 編號相符 comes first in every order, the others under a heading of their own', s.groups.length === 2 && s.groups[0].t === '編號相符' && s.groups[0].ids.join() === 'sw0010' && s.groups[1].ids.join() === 'sw0010a' && s.groups[1].t !== '', J(s.groups));
    await sortBy(p, '年份'); await years(p, 1978, 2019); s = await see(p);
    ok('B text: 編號相符 obeys the other filters (a number outside the chosen years is not listed)', s.ids.length === 0, s.line);
    await years(p, 1978, 2026);
    // the text is shared by the kinds
    await type(p, '10'); await kind(p, 'set'); s = await see(p);
    ok('B text: the text goes along to the sets; 10 is 10-1 there, then everything with 10 in its number or name', s.q === '10' && s.line === '編號相符: 10-1 | 2026: 10188-1 | 2019: 75810-1 | 2011: col04-10 | 2005: 8-10', J([s.q, s.line]));
    await q('75810', '編號相符: 75810-1', 'a set number without its -1');
    await q('75810-1', '編號相符: 75810-1', '… and with it');
    await q('７５８１０', '編號相符: 75810-1', '… in full-width digits');
    await q('8804-10', '編號相符: col04-10', 'a set is found under its other number');
    await q('COL04-10', '編號相符: col04-10', '… and under the one it is listed by');
    await q('8804', '2011: col04-10 col04-11', 'a piece of the other number finds it as well');
    await q('upside down', '2019: 75810-1', 'a set by its name');
    await kind(p, 'part');
    await q('3001', '編號相符: 3001', 'a part by its number');
    await q('3626bpr0001', '編號相符: 3626BPR0001', 'a part number with capitals, typed small');
    await q('3626BPR0001', '編號相符: 3626BPR0001', '… and typed as it is');
    await q('973c28H02', '2019: 973c28h02pr4830', 'the beginning of a part number');
    await q('2 x 4', '1979: 3001', 'sizes in a part name');
    await q('brick 2x9', '', 'every word has to be there');
    s = await q('brick 2x4', '1979: 3001', 'a size may be typed without spaces');      // a size is one thing, however it is written
    await kind(p, 'fig'); s = await see(p); ok('B text: back at the figures the box still has the last text', s.q === 'brick 2x4' && s.ids.length === 0, J([s.q, s.ids]));
    await p.fill('#sQ', 'x'.repeat(80)); s = await see(p); ok('B text: the box takes 60 characters', s.q.length === 60, String(s.q.length));
    await p.done(); }

  /* ===== 8. groups: folding, 500 at a time ===== */
  { const p = await open(LARGE); const head = t => p.locator('#sResults h2.sg button').filter({ hasText: t });
    await head('2026').click(); await still(p); let s = await see(p);
    ok('B fold: a folded year keeps its heading and gives its places to the next ones', s.groups.map(g => g.t + g.open + g.ids.length).join() === '2026false0,2025true300,2024true200' && s.ids.length === 500, J(s.groups.map(g => [g.t, g.open, g.ids.length])));
    ok('B fold: … only the files that needs are read', J(seen) === J(['index', 'fig-2026', 'fig-2025', 'fig-2024']), J(seen));
    ok('B notes: with a year folded the note still tells 500 and the total; the rest is counted without the folded year', /500 筆/.test(s.groups[0].n) && /共 1,120 款/.test(s.groups[0].n) && s.page === '顯示更多（還有 320 款）', J([s.groups[0].n, s.page]));
    ok('B fold: the focus stays on the heading that was pressed', /^BUTTON\[s-group\]$/.test(s.focus), s.focus);
    await press(p, 's-page'); s = await see(p);
    ok('B paging: with a folded year 顯示更多 goes on to the very end', s.ids.length === 820 && s.page === null && s.groups[s.groups.length - 1].t === '年份不明', J([s.ids.length, s.page, s.heads]));
    await head('2026').click(); await still(p); s = await see(p);
    ok('B fold: a second press unfolds it', s.groups[0].open === 'true' && s.groups[0].ids.length === 300 && s.ids.length === 1000, J([s.ids.length, s.heads]));
    for (const t of ['2026', '2025', '2024', '2005', '2003', '年份不明']) { await head(t).click(); await still(p); }
    s = await see(p); ok('B fold: with everything folded only the headings are left, and they still work', s.ids.length === 0 && s.groups.length === 6 && s.groups.every(g => g.open === 'false') && s.page === null && s.empty === null, J([s.groups.map(g => [g.t, g.open]), s.page, s.empty]));
    await head('2003').click(); await still(p); s = await see(p); ok('B fold: one of them opened again', s.ids.length === 80 && s.groups[4].open === 'true', J([s.ids.length, s.heads]));
    await type(p, 'item'); await sortBy(p, '主題'); s = await see(p);
    ok('B paging: grouped by theme it is 500 at a time as well', s.ids.length === 500 && s.heads === 'City=前 500 筆，共 1,120 款' && s.page === '顯示更多（還有 620 款）', J([s.ids.length, s.heads, s.page]));
    await press(p, 's-page'); await press(p, 's-page'); s = await see(p);
    ok('B paging: … to the end, with the second theme after the first', s.ids.length === 1120 && s.heads === 'City=748 款，共 1,120 款 | Space=372 款' && s.groups[0].ids.length === 748 && s.page === null && new Set(s.ids).size === 1120, J([s.ids.length, s.heads, s.page]));
    await sortBy(p, '編號'); s = await see(p); const one = s; await press(p, 's-page'); await press(p, 's-page'); s = await see(p);
    ok('B paging: a new order starts at the first 500 again; one heading carries the note', one.ids.length === 500 && one.groups.length === 1 && one.groups[0].n === '前 500 筆，共 1,120 款' && one.ids[499] === 'bb0200', J([one.ids.length, one.heads, one.ids[499]]));
    ok('B paging: an order without groups goes to the very end, nothing twice, nothing left out', J(s.ids) === J(BIG.map(r => r[0]).slice().sort()) && s.page === null && s.groups[0].n === '共 1,120 款', J([s.ids.length, s.heads, s.page]));
    await type(p, ''); s = await see(p); ok('B paging: changed text starts at the first 500 again', s.ids.length === 500, String(s.ids.length));
    await press(p, 's-page'); await kind(p, 'set'); await kind(p, 'fig'); s = await see(p);
    ok('B paging: how far one kind is opened is kept while looking at another', s.ids.length === 1000, String(s.ids.length));
    await p.done(); }
  { const p = await open(LARGE);
    // two taps on the same spot, the second within a blink: the page has moved under the finger, the second one must not count
    const twice = sel => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; for (let i = 0; i < 2; i++) { const t = i ? document.elementFromPoint(x, Math.min(y, innerHeight - 1)) || e : e; t.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: i + 1, clientX: x, clientY: y, view: window })); } }, sel);
    await later(p, 600); await twice('#sResults [data-act="s-page"]'); await still(p); let s = await see(p);
    ok('B double tap: on 顯示更多 opens one more helping, not two', s.ids.length === 1000 && s.hash.indexOf('find') < 0, J([s.ids.length, s.hash]));
    await later(p, 600); await twice('#sThemes .schip'); await still(p); s = await see(p); ok('B double tap: on a chip switches it on, not on and off', s.themes.filter(t => /\*$/.test(t)).length === 1, J(s.themes));
    await later(p, 600); await twice('[data-act="s-dir"]'); await still(p); s = await see(p); ok('B double tap: on the direction button turns the order once', s.dir === '由舊到新', s.dir);
    await later(p, 600); await twice('[data-act="s-scope"]'); await still(p); s = await see(p); ok('B double tap: on 目錄／收藏 switches once', s.scope === '收藏/true', s.scope);
    await press(p, 's-scope'); await kind(p, 'part'); await kind(p, 'fig'); await later(p, 600);
    const landed = await p.evaluate(() => { document.querySelector('#sKinds input[value="part"]').click(); const c = document.querySelector('#sResults .cell'), id = c && c.dataset.id; if (c) c.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 2, view: window })); return id; }); await later(p, 300); s = await see(p);
    ok('B double tap: a tap that lands on the list right after it was replaced opens nothing', landed === '3070pr1' && s.on && !(await p.locator('#dlgPart[open]').count()) && !/find/.test(s.hash), J([landed, s.on, s.hash]));
    await later(p, 600); await cell(p, '3070pr1').click(); ok('B double tap: … a moment later the same tap opens it', await p.locator('#dlgPart[open]').count() === 1);
    await p.done(); }

  /* ===== 9. grid and list ===== */
  { const collection = [{ id: 'st003', type: 'fig', name: 'Will', qty: 12, cond: 'U' }], build = { st003: { 'q3001|4': 2 } };
    const p = await open(SMALL, { store: { collection, build } });
    const cells = () => p.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).map(e => { const i = e.querySelector('img'); return { id: e.dataset.id, tag: e.tagName, h: e.getAttribute('href'), l: e.getAttribute('aria-label'), t: e.getAttribute('title'), tx: e.innerText.replace(/\s+/g, ' ').trim(), src: i ? i.getAttribute('src') : '', alt: i ? i.getAttribute('alt') : '', lazy: i ? i.loading + '/' + i.decoding + '/' + i.referrerPolicy : '', ph: !!e.querySelector('.ph svg') }; }));
    const by = (c, id) => c.find(x => x.id === id);
    let c = await cells(), w = by(c, 'st003');
    ok('B grid: a figure is a link to its card, named with number, name and year for screen readers and as a tip', w.tag === 'A' && w.h === '#find=st003' && /st003/.test(w.l) && /Will Byers/.test(w.l) && /2019/.test(w.l) && w.t === w.l, J(w));
    ok('B grid: nothing but the picture and, for things in the collection, their number is written on a tile', w.tx === '12' && by(c, 'st010').tx === '' && /12/.test(w.l), J([w.tx, by(c, 'st010').tx, w.l]));
    ok('B grid: pictures are the small version, loaded lazily and without a referrer', w.src === small('sets/fig-006407/60531.jpg') && w.lazy === 'lazy/async/no-referrer' && w.alt === '', J([w.src, w.lazy, w.alt]));
    ok('B a figure the catalogue has no picture of shows the recognition service\'s picture of its number, lazily and without a referrer like the others', by(c, 'sw0010a').src === SHOT('sw0010a') && by(c, 'gen002').src === SHOT('gen002') && by(c, 'gen002').lazy === 'lazy/async/no-referrer' && !c.some(x => x.ph) && c.filter(x => x.src.indexOf(RB) === 0).length === 11, J(c.filter(x => x.src.indexOf(RB) !== 0).map(x => [x.id, x.src, x.ph])));
    ok('B grid: an undated item has no year in its name', !/19\d\d|20\d\d|0 年|undefined|NaN/.test(by(c, 'gen001').l), by(c, 'gen001').l);
    const geo = await p.evaluate(() => { const r = Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 4).map(e => e.querySelector('.pic').getBoundingClientRect()); return [r.map(x => Math.round(x.top)), r.map(x => Math.round(x.width / x.height * 100) / 100)]; });
    ok('B grid: three in a row at 390 px, square', geo[0][0] === geo[0][2] && geo[0][3] > geo[0][0] && geo[1].every(r => r === 1), J(geo));
    await press(p, 's-view'); let s = await see(p); c = await cells(); w = by(c, 'st003');
    ok('B list: the view button changes to the list, says what the next press does, and keeps the order', s.list && !s.grid && /格狀/.test(s.view) && s.line.indexOf('2026: ani001 sw0002 sw0010 sw0010a | 2019: st003') === 0, J([s.view, s.line]));
    ok('B list: a figure shows name, number, year and theme', /Will Byers/.test(w.tx) && /st003/.test(w.tx) && /2019/.test(w.tx) && /Stranger Things/.test(w.tx) && w.h === '#find=st003' && w.src === small('sets/fig-006407/60531.jpg'), J(w));
    const note = async (label, id) => { await sortBy(p, label); return by(await cells(), id).tx; };
    const n1 = await note('零件數', 'sw0010'), n2 = await note('出現套組數', 'sw0010'), n3 = await note('已有零件數', 'st003'), n4 = await note('已有零件比例', 'st003');
    ok('B list: the figure at the end is the one the order goes by: pieces, sets, parts at hand, their share', /\b4 個零件/.test(n1) && /12 個套組/.test(n2) && /2／4/.test(n3) && /50%/.test(n4), J([n1, n2, n3, n4]));
    await kind(p, 'set'); c = await cells(); ok('B list: a set or a part without a picture has the placeholder', c.filter(x => x.ph).map(x => x.id).join() === '700-1' && by(c, '700-1').src === '', J(c.filter(x => x.ph).map(x => x.id))); w = by(c, '75810-1'); s = await see(p); const m1 = await note('人偶數', '75810-1');
    ok('B list: the view is the same for the other kinds; a set shows name, number, year, theme and pieces', s.list && /The Upside Down/.test(w.tx) && /75810-1/.test(w.tx) && /2019/.test(w.tx) && /Stranger Things/.test(w.tx) && /2,287/.test(w.tx) && /8 款人偶/.test(m1) && w.h === '#find=75810-1', J([w, m1]));
    await kind(p, 'part'); c = await cells(); w = by(c, '3001'); const m2 = await note('出現套組數', '3001'), m3 = await note('顏色數', '3001');
    ok('B list: a part shows name, number, category, the years it was made and its colours', w.tag === 'BUTTON' && w.h === null && /Brick 2 x 4/.test(w.tx) && /3001/.test(w.tx) && /Bricks/.test(w.tx) && /1979–2026/.test(w.tx) && /5 色/.test(w.tx) && /5,000/.test(m2) && /5 色/.test(m3), J([w, m2, m3]));
    ok('B list: a part of a single year shows it once', /・2026・/.test(by(c, '11000').tx), by(c, '11000').tx);
    await press(p, 's-view'); c = await cells();
    ok('B grid: a part is a button with number and name, showing its most common colour', by(c, '3001').tag === 'BUTTON' && /3001 Brick 2 x 4/.test(by(c, '3001').l) && by(c, '3001').src === RB + 'parts/elements/300121.jpg' && by(c, '11000').src === small('parts/ldraw/0/11000.png'), J([by(c, '3001'), by(c, '11000').src]));
    await p.setViewportSize({ width: 1000, height: 800 }); const wide = await p.evaluate(() => { const r = Array.from(document.querySelectorAll('#sResults .sgrid .pic')).map(e => Math.round(e.getBoundingClientRect().width)); return [r[0], getComputedStyle(document.querySelector('#sResults .sgrid')).gridTemplateColumns.split(' ').length]; });
    ok('B grid: more than three in a row on a wide screen', wide[1] > 3, J(wide));
    await p.done(); }

  /* ===== 10. the window of one part ===== */
  { const p = await open(SMALL, { ctx: { permissions: ['camera', 'clipboard-read', 'clipboard-write'] }, store: { settings: { persistAsked: true } } });
    await kind(p, 'part');
    const win = () => p.evaluate(() => { const d = document.querySelector('#dlgPart'), q = s => d.querySelector(s), tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : null, i = q('.pic img');
      return { open: d.open, title: tx(q('#partTitle')), body: tx(q('#partBody')), src: i ? i.getAttribute('src') : '', ph: !!q('.pic.ph svg'), box: Math.round(q('.pic') ? q('.pic').getBoundingClientRect().width : 0),
        hues: Array.from(d.querySelectorAll('[data-act="part-color"]')).map(b => tx(b) + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join('|'), dots: Array.from(d.querySelectorAll('[data-act="part-color"] .dot')).map(b => getComputedStyle(b).backgroundColor).join('|'),
        links: Array.from(d.querySelectorAll('a')).map(a => [tx(a), a.href, a.target, a.rel]), add: tx(q('[data-act="part-add"]')), msg: tx(q('.dlg-msg')), copy: q('[data-act="copy"]') ? q('[data-act="copy"]').dataset.v : null, within: d.contains(document.activeElement) }; });
    const openPart = async id => { await cell(p, id).click(); await p.waitForSelector('#dlgPart[open]'); return win(); };
    const shutPart = async () => { await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('#dlgPart').open && !document.querySelector('#partBody').firstChild); };
    let w = await openPart('3001');
    ok('B part: a cell opens the window with name, number, category, years and number of sets', w.title === 'Brick 2 x 4' && /3001/.test(w.body) && /Bricks/.test(w.body) && /1979–2026/.test(w.body) && /5,000/.test(w.body) && w.copy === '3001' && w.within, J([w.title, w.body.slice(0, 160), w.within]));
    ok('B part: the colours it comes in are buttons with a dot, the most common one shown', w.hues === 'Red*|White|Black|Dark Bluish Gray|不分顏色' && w.dots === 'rgb(201, 26, 9)|rgb(255, 255, 255)|rgb(5, 19, 29)|rgb(108, 110, 104)|rgb(5, 19, 29)', J([w.hues, w.dots]));
    ok('B part: a numbered picture is taken as it is from parts/elements/, 240 px wide', w.src === RB + 'parts/elements/300121.jpg' && w.box === 240, J([w.src, w.box]));
    const pics = []; for (const n of ['White', 'Black', 'Dark Bluish Gray', '不分顏色']) { await p.locator('#dlgPart [data-act="part-color"]').filter({ hasText: n }).click(); w = await win(); pics.push([w.src, w.ph, w.hues.indexOf(n + '*') >= 0]); }
    ok('B part: pressing a colour shows its picture and marks it: drawing, photo, any other address, none', J(pics) === J([[small('parts/ldraw/15/3001.png'), false, true], [small('parts/photos/0/3001-0-' + UUID2 + '.jpg'), false, true], [small('parts/extra/3001-72.jpg'), false, true], ['', true, true]]), J(pics));
    const lk = w.links;
    ok('B part: links to the part at Rebrickable and to a search at BrickLink, new tab, no referrer', lk.length === 2 && /Rebrickable/.test(lk[0][0]) && lk[0][1] === 'https://rebrickable.com/parts/3001/' && /BrickLink/.test(lk[1][0]) && lk[1][1] === 'https://www.bricklink.com/v2/search.page?q=3001' && lk.every(l => l[2] === '_blank' && /noopener/.test(l[3]) && /noreferrer/.test(l[3])), J(lk));
    ok('B part: small print says whose numbers these are', /Rebrickable/.test(await p.locator('#dlgPart .help').innerText()) && /BrickLink/.test(await p.locator('#dlgPart .help').innerText()), await p.locator('#dlgPart .help').innerText());
    await p.locator('#dlgPart [data-act="copy"]').click(); await p.waitForFunction(() => /複製/.test(document.querySelector('#dlgPart .dlg-msg').textContent)); w = await win();
    ok('B part: 複製 puts the number on the clipboard and says so inside the window', await p.evaluate(() => navigator.clipboard.readText()) === '3001' && w.msg === '已複製 3001' && w.open, J([w.msg]));
    // into the collection, in the colour that is shown
    await p.locator('#dlgPart [data-act="part-color"]').filter({ hasText: 'White' }).click(); await p.locator('#dlgPart [data-act="part-add"]').click(); await p.waitForFunction(() => /已加入收藏/.test(document.querySelector('#toastMsg').textContent));
    let c = await store(p, 'collection'), s = await see(p);
    ok('B part: 加入收藏 saves a part with number, name, category and the picture on show', c.length === 1 && c[0].type === 'part' && c[0].id === '3001' && c[0].name === 'Brick 2 x 4' && c[0].category === 'Bricks' && c[0].qty === 1 && c[0].img === small('parts/ldraw/15/3001.png'), J(c));
    ok('B part: … the window is closed, the cell has its badge and the focus', !(await win()).open && await cell(p, '3001').locator('.own').textContent() === '1' && s.focus === 'BUTTON[s-part]=3001', J([s.focus]));
    w = await openPart('3001'); await p.locator('#dlgPart [data-act="part-add"]').click(); await later(p, 100); c = await store(p, 'collection');
    ok('B part: opened again it says that one is there, and adds one more to the same entry', /已有 1/.test(w.add) && c.length === 1 && c[0].qty === 2 && await cell(p, '3001').locator('.own').textContent() === '2', J([w.add, c.map(r => [r.id, r.qty])]));
    await p.waitForTimeout(500); await p.click('#toastAct'); await later(p, 100); c = await store(p, 'collection'); ok('B part: 復原 takes it back', c[0].qty === 1 && await cell(p, '3001').locator('.own').textContent() === '1', J(c.map(r => [r.id, r.qty])));
    await p.click('[data-tab="collection"]'); await later(p, 100); const row = await p.evaluate(() => { const e = document.querySelector('#colList'); return [e.textContent.replace(/\s+/g, ' '), Array.from(e.querySelectorAll('img')).map(i => i.getAttribute('src'))]; });
    ok('B part: on the 收藏 page it is an entry like the others, with its picture', /Brick 2 x 4/.test(row[0]) && /3001/.test(row[0]) && row[1][0] === small('parts/ldraw/15/3001.png'), J([row[0].slice(0, 120), row[1]]));
    await toSearch(p);
    w = await openPart('3626BPR0001'); ok('B part: a number with capitals keeps them in the window, the link and the picture', w.copy === '3626BPR0001' && w.links[0][1] === 'https://rebrickable.com/parts/3626BPR0001/' && w.src === small('parts/ldraw/4/3626BPR0001.png') && w.hues === 'Red*', J([w.copy, w.links[0][1], w.src])); await shutPart(); s = await see(p);
    ok('B part: Escape closes the window, the focus is back on its cell', s.focus === 'BUTTON[s-part]=3626BPR0001', s.focus);
    w = await openPart('x9'); ok('B part: one with nothing known (no category, year, colour, picture) opens too', w.open && w.title === 'mystery' && w.ph && w.hues === '' && !/undefined|NaN|null/.test(w.body), J([w.title, w.body.slice(0, 80)])); await p.click('#dlgPart [data-act="close-dlg"]'); await later(p, 100);
    await chip(p, '#sColors', 'Dark Bluish Gray'); w = await openPart('3001'); ok('B part: with a colour chosen in the filter the window starts in that colour', w.hues === 'Red|White|Black|Dark Bluish Gray*|不分顏色' && w.src === small('parts/extra/3001-72.jpg'), J([w.hues, w.src])); await shutPart(); s = await see(p);
    ok('B part: the list behind is as it was', s.line === '2005: 32062 | 1979: 3001' && s.colors.indexOf('Dark Bluish Gray=2*') > 0, J([s.line, s.colors]));
    await p.done(); }

  /* ===== 11. from a cell to the card and back ===== */
  { const p = await open(SMALL); await type(p, 'will'); await cell(p, 'st003').click(); await card(p);
    const t1 = await tail(p); let h = await p.evaluate(() => [location.hash, document.querySelector('#results .match h2').textContent, document.querySelectorAll('.tabbar [aria-current]').length]);
    ok('B card: a figure\'s cell opens its full card', h[0] === '#find=st003' && h[1] === 'Will Byers' && /零件清單（已有 0／4）/.test(await p.locator('#results .detail').innerText()), J(h));
    ok('B card: it ends with 回到搜尋 and nothing else', t1 === '回到搜尋', t1);
    let s = await back(p, () => p.click('[data-act="row-back"]'));
    ok('B card: 回到搜尋 shows the same list, the text still in the box, the focus on the cell that was opened', s.on && s.line === '2019: st003' && s.q === 'will' && s.focus === 'A=st003', J([s.line, s.q, s.hash, s.focus]));
    await p.goForward(); await card(p); ok('B card: forward opens the card again, 回到搜尋 still at its end', await tail(p) === '回到搜尋' && await p.evaluate(() => location.hash) === '#find=st003', await tail(p));
    s = await back(p, () => p.goBack()); ok('B card: … and back is the list again', s.line === '2019: st003' && s.focus === 'A=st003', J([s.line, s.focus]));
    // a set, one step deeper, and all the way back
    await type(p, ''); await kind(p, 'set'); await cell(p, '75810-1').click(); await card(p); const a = await tail(p);
    await p.click('#results .flist a.fr'); await p.waitForFunction(() => location.hash === '#find=st003'); await card(p); const deep = await tail(p);
    await p.goBack(); await p.waitForFunction(() => location.hash === '#find=75810-1'); await card(p); const again = await tail(p);
    ok('B card: a set\'s card opened from the list still ends with 回到搜尋 after a look at one of its figures and back', a === '回到搜尋' && again === '回到搜尋', J([a, deep, again]));
    s = await back(p, () => p.goBack()); ok('B card: one more step back is the list of the sets, focus on the set', s.kind === 'set' && s.ids.length === SET.length && s.focus === 'A=75810-1', J([s.kind, s.ids.length, s.focus]));
    // a set found under its other number
    await type(p, '8804-10'); await cell(p, 'col04-10').click(); await card(p); h = await p.evaluate(() => [location.hash, document.querySelector('#results .match h2').textContent]); ok('B card: a set that was found by its other number opens under the number it is listed by', h[0] === '#find=col04-10' && h[1] === 'Sailor', J(h));
    s = await back(p, () => p.click('[data-act="row-back"]'));
    // round the pages with back and forward
    const to = async (h, fn) => { await fn(); await p.waitForFunction(x => location.hash === x, h, { timeout: 8000 }); await later(p, 200); };
    const here = () => p.evaluate(() => location.hash + ' ' + ['scan', 'search', 'collection'].filter(v => !document.querySelector('#view-' + v).hidden).join('+') + ' ' + document.querySelector('.tabbar [aria-current]').dataset.tab);
    await type(p, ''); await to('#find=75810-1', () => cell(p, '75810-1').click()); await to('#scan', () => p.evaluate(() => { location.hash = '#scan'; })); await to('#collection', () => p.click('[data-tab="collection"]')); await to('#search', () => p.click('[data-tab="search"]')); await still(p); await to('#find=col04-10', () => cell(p, 'col04-10').click());
    const trail = []; for (const [step, h] of [['goBack', '#search'], ['goBack', '#collection'], ['goBack', '#scan'], ['goBack', '#find=75810-1'], ['goBack', ''], ['goForward', '#find=75810-1'], ['goForward', '#scan'], ['goForward', '#collection'], ['goForward', '#search'], ['goForward', '#find=col04-10']]) { await to(h, () => p[step]()); trail.push(await here()); }
    ok('B history: back and forward through cards, 掃描, 收藏 and 搜尋 always show the page of the address', J(trail) === J(['#search search search', '#collection collection collection', '#scan scan scan', '#find=75810-1 scan scan', ' search search', '#find=75810-1 scan scan', '#scan scan scan', '#collection collection collection', '#search search search', '#find=col04-10 scan scan']), J(trail));
    await to('#search', () => p.goBack()); await still(p); s = await see(p); ok('B history: … and the list is still the one of the sets', s.kind === 'set' && s.ids.length === SET.length, J([s.kind, s.ids.length]));
    // Ctrl+click: another tab of the browser, this one stays as it is
    const pages = p.context().pages().length; await p.waitForTimeout(520); await cell(p, '10-1').fastClick({ modifiers: ['Control'] }); await p.waitForTimeout(400); s = await see(p);
    ok('B card: Ctrl and a click opens the card in a tab of its own, this list stays', s.on && s.ids.length === SET.length && p.context().pages().length === pages + 1, J([s.on, p.context().pages().length - pages]));
    await p.done(); }

  { // a long list: the place in it is found again
    const p = await open(LARGE); await press(p, 's-page'); await press(p, 's-view'); await press(p, 's-view'); await later(p, 100);
    const spot = async () => { const v = await p.evaluate(() => { const h = innerHeight, c = Array.from(document.querySelectorAll('#sResults .cell')).find(e => { const r = e.getBoundingClientRect(); return r.top > 150 && r.bottom < h - 160; }), r = c.getBoundingClientRect(); return [c.dataset.id, r.left + r.width / 2, r.top + r.height / 2, Math.round(scrollY), Math.round(r.top)]; }); return v; };
    await p.evaluate(() => scrollTo(0, 5200)); await later(p, 100); const v = await spot(); await p.waitForTimeout(520); await p.mouse.click(v[1], v[2]); await card(p);
    const y1 = await p.evaluate(() => Math.round(scrollY)), name = await p.locator('#results .match h2').textContent().catch(() => '');
    ok('B place: the card opens at its top', y1 === 0 && name === 'Card of ' + v[0], J([y1, name, v[0]]));
    let s = await back(p, () => p.click('[data-act="row-back"]')); const top = await cell(p, v[0]).evaluate(e => Math.round(e.getBoundingClientRect().top));
    ok('B place: 回到搜尋 comes back to the same place in the 1,000 rows, the cell where it was', s.ids.length === 1000 && Math.abs(s.top - v[3]) <= 2 && Math.abs(top - v[4]) <= 2 && s.focus === 'A=' + v[0], J([s.ids.length, s.top, v, top, s.focus]));
    await p.evaluate(() => scrollTo(0, 9000)); await later(p, 100); const w = await spot(); await p.waitForTimeout(520); await p.mouse.click(w[1], w[2]); await card(p); s = await back(p, () => p.goBack());
    ok('B place: … and so does the browser\'s own back button', Math.abs(s.top - w[3]) <= 2 && s.focus === 'A=' + w[0], J([s.top, w, s.focus]));
    await p.evaluate(() => scrollTo(0, 7000)); await later(p, 100); const y = (await see(p)).top; await p.click('[data-tab="stats"]'); await p.waitForSelector('#view-stats:not([hidden])'); s = await toSearch(p);
    ok('B place: leaving by the bar and coming back shows the list where it was left', y > 6000 && Math.abs(s.top - y) <= 2 && s.ids.length === 1000, J([y, s.top, s.ids.length]));
    await p.done(); }

  /* ===== 12. #search=<text>, the number box, state and reload ===== */
  { const p = await open(SMALL, { hash: '#search=will%20byers' }); let s = await see(p);
    ok('B address: #search=<text> opens the page with the text in the box and its answer', s.on && s.q === 'will byers' && s.line === '2019: st003', J([s.q, s.line]));
    ok('B address: the address is plain #search afterwards, with no extra step in the history', s.hash === '#search' && s.len <= 2, J([s.hash, s.len]));
    await type(p, ''); await cell(p, 'st003').click(); await card(p); s = await back(p, () => p.goBack());
    ok('B address: going back later does not put the old text back', s.q === '' && s.ids.length === 13, J([s.q, s.ids.length]));
    const go = async h => { await p.evaluate(x => { location.hash = x; }, h); await later(p, 100); await still(p); return see(p); };
    s = await go('#search=' + encodeURIComponent('ｍｉｋｅ')); ok('B address: it works while the page is already open', s.q === 'ｍｉｋｅ' && s.line === '2019: st010' && s.hash === '#search', J([s.q, s.line, s.hash]));
    s = await go('#search=%E0%A4%A'); ok('B address: broken percent signs are taken as text, no error', s.on && s.q === '%E0%A4%A' && s.hash === '#search', J([s.q, s.hash]));
    s = await go('#search=' + encodeURIComponent('<img src=x onerror=window.__x=9>')); ok('B address: a tag in it stays text', s.x === undefined && s.q === '<img src=x onerror=window.__x=9>' && await p.locator('#sResults img[src="x"]').count() === 0, J([s.q, s.x]));
    s = await go('#search=' + 'abc%20'.repeat(40)); ok('B address: a long one is cut to 60 characters', s.q.length <= 60 && s.q.indexOf('abc abc') === 0, J([s.q.length, s.q]));
    s = await go('#search=will%00%0A%E2%80%AEbyers%0A'); ok('B address: control and direction signs are taken out', /^will ?byers$/.test(s.q), J(s.q));
    await kind(p, 'set'); s = await go('#search=sailor'); ok('B address: the kind chosen last stays chosen', s.kind === 'set' && s.line === '2011: col04-10', J([s.kind, s.line]));
    s = await go('#search='); ok('B address: an empty text empties the box', s.q === '' && s.ids.length === SET.length && s.hash === '#search', J([s.q, s.ids.length, s.hash]));
    // the link from the number box on the scan page
    const look = async t => { await p.evaluate(() => { location.hash = '#scan'; }); await p.waitForSelector('#formFind'); await p.waitForFunction(() => !document.querySelector('#resHead')); await p.fill('#findQ', t); await p.press('#findQ', 'Enter'); await card(p);
      return p.evaluate(() => { const a = Array.from(document.querySelectorAll('#results a')).find(e => /到「搜尋」/.test(e.textContent)); return [a ? a.textContent.trim() : null, a ? a.getAttribute('href') : null, a ? a.target : null, document.querySelector('#results').textContent]; }); };
    await kind(p, 'fig'); let l = await look('will byers');
    ok('B number box: words get a link 到「搜尋」用名稱找, in this page, and the text says that names and parts are looked for there', l[0] === '到「搜尋」用名稱找' && l[1] === '#search=will%20byers' && !l[2] && /名稱/.test(l[3]) && /零件/.test(l[3]) && /「搜尋」/.test(l[3]) && !/在這裡查不到/.test(l[3]), J([l[0], l[1], l[2], l[3].slice(0, 120)]));
    await p.locator('#results a').filter({ hasText: '到「搜尋」' }).click(); await p.waitForSelector('#view-search:not([hidden])'); await still(p); s = await see(p);
    ok('B number box: the link opens the search page with that text', s.q === 'will byers' && s.line === '2019: st003' && s.hash === '#search' && s.top === 0, J([s.q, s.line, s.hash, s.top]));
    l = await look('zz99999'); ok('B number box: a number the catalogue does not have gets the link too', l[1] === '#search=zz99999', J(l.slice(0, 2)));
    l = await look('st003'); ok('B number box: a number that was found does not', l[0] === null, J(l.slice(0, 2)));
    await p.done(); }

  { const p = await open(LARGE); const first = setting(await see(p));
    await kind(p, 'part'); await chip(p, '#sColors', 'White'); await sortBy(p, '出現套組數'); await press(p, 's-dir'); await years(p, 1979, 2026); const part = setting(await see(p));
    await kind(p, 'fig'); await chip(p, '#sThemes', 'City'); await years(p, 2003, 2026); await p.locator('#sResults h2.sg button').filter({ hasText: '2025' }).click(); await still(p); await press(p, 's-page'); await press(p, 's-view'); await press(p, 's-filters'); const fig = await see(p);
    await p.click('[data-tab="history"]'); await p.waitForSelector('#view-history:not([hidden])'); let s = await toSearch(p);
    ok('B state: another page and back: text, kind, years, chips, order, view, folded groups and the number of rows are as they were', setting(s) === setting(fig) && J(s.groups.map(g => [g.t, g.open])) === J(fig.groups.map(g => [g.t, g.open])) && J(s.ids) === J(fig.ids), J([setting(s), setting(fig)]));
    await press(p, 's-view'); await press(p, 's-filters'); await kind(p, 'part'); s = await see(p); ok('B state: … and those of the other kind as well', setting(s) === part, J([setting(s), part]));
    await p.fill('#sQ', 'brick'); await p.press('#sQ', 'Enter'); await still(p); await press(p, 's-scope');
    await p.reload(); await still(p); s = await see(p);
    ok('B state: a reload starts from the beginning: figures, empty box, all years, 目錄, by year, newest first, grid, filters open', setting(s) === first && s.kind === 'fig' && s.q === '' && s.scope === '目錄/false' && s.sort === 'year' && s.dir === '由新到舊' && s.grid && s.filters, J([setting(s), first]));
    const kept = await p.evaluate(() => Object.keys(localStorage).concat(Object.keys(sessionStorage))); ok('B state: nothing of the search is written on the device', !kept.some(k => /sea|search|browse/i.test(k)), J(kept));
    await p.done(); }

  /* ===== 13. 已有零件數 with a real parts checklist ===== */
  { const p = await open(SMALL); await sortBy(p, '已有零件數'); let s = await see(p);
    ok('B parts at hand: with nothing ticked every figure counts as 0 and the plain order stands', s.ids.join(' ') === FIG.map(r => r[0]).join(' '), s.ids.join(' '));
    await cell(p, 'st003').click(); await card(p); await p.click('[data-act="part-have"][data-i="1"]'); await p.click('[data-act="part-have"][data-i="0"]'); const h = await p.locator('#partsHead').textContent();
    s = await back(p, () => p.click('[data-act="row-back"]'));
    ok('B parts at hand: after ticking two of its four parts on the card the figure is first', h === '零件清單（已有 2／4）' && s.ids[0] === 'st003' && s.ids.length === 13, J([h, s.ids.slice(0, 3)]));
    if (s.grid) await press(p, 's-view'); const t1 = await cell(p, 'st003').innerText(); await sortBy(p, '已有零件比例'); const t2 = await cell(p, 'st003').innerText(); s = await see(p);
    ok('B parts at hand: the list writes 2／4 and 50%', /2／4/.test(t1) && /50%/.test(t2) && s.ids[0] === 'st003', J([t1, t2]));
    await press(p, 's-dir'); s = await see(p); ok('B parts at hand: turned round it is last', s.ids[12] === 'st003', J(s.ids));
    await cell(p, 'st003').click(); await card(p); await p.click('[data-act="part-none"]'); await back(p, () => p.click('[data-act="row-back"]')); await press(p, 's-dir'); s = await see(p); const t3 = await cell(p, 'st003').innerText();
    ok('B parts at hand: 全部歸零 counts at once: back to the plain order', s.ids[0] === 'ani001' && /0%/.test(t3), J([s.ids.slice(0, 3), t3]));
    await p.done(); }

  /* ===== 14. a file that does not come ===== */
  { // the middle file of the plain list
    const p = await open(SMALL, { bad: { 'fig-2010': 'cut' } }); let s = await see(p);
    ok('B failing file: the page says that part of the catalogue could not be read and offers 再試一次', /沒讀到|讀不到/.test(s.status) && s.retry >= 1, J([s.status, s.retry]));
    ok('B failing file: what was read before it is shown', s.line.indexOf('2026: ani001 sw0002 sw0010 sw0010a | 2019: st003 st010') === 0, s.line);
    ok('B failing file: what was read after it is shown as well (the plain list)', s.ids.indexOf('sw0585') >= 0 && s.ids.indexOf('hp001') >= 0 && s.ids.length === 11, s.line);
    await type(p, 'o'); s = await see(p); const got = seen.length;
    ok('B failing file: a search shows what the other files have, with the same message', s.line === '2026: ani001 sw0002 sw0010a | 2009: sw0585 | 2001: hp001 | 1978: old002 | 年份不明: gen002' && s.retry >= 1 && /沒讀到|讀不到/.test(s.status), J([s.line, s.status, s.retry]));
    await sortBy(p, '編號'); await sortBy(p, '年份');
    ok('B failing file: it is not asked for again and again by itself', seen.length === got, J(seen.slice(got)));
    await p.click('[data-act="s-retry"]:visible'); await still(p); s = await see(p);
    ok('B failing file: 再試一次 asks for that file only; still broken it says so again', J(seen.slice(got)) === J(['fig-2010']) && s.retry >= 1 && /沒讀到|讀不到/.test(s.status), J([seen.slice(got), s.status]));
    bad = {}; await p.click('[data-act="s-retry"]:visible'); await still(p); s = await see(p);
    ok('B failing file: when it comes the list is complete and the message is gone', s.line === '2026: ani001 sw0002 sw0010a | 2010: cty2 cty10 | 2009: sw0585 | 2001: hp001 | 1978: old002 | 年份不明: gen002' && s.status === '' && s.retry === 0 && seen.length === got + 2, J([s.line, s.status, s.retry]));
    await type(p, ''); s = await see(p); ok('B failing file: … in the plain list too', s.ids.length === 13 && s.status === '', J([s.ids.length, s.status]));
    await p.done(); }
  { const how = { 'status 500': 500, 'status 404': 404, 'not JSON': { text: '<html>no</html>' }, 'cut off in the middle': { text: '{"themes":["A"],"id":["ab' }, 'null': { text: 'null' }, 'a list': [], 'a number': { text: '5' }, 'no numbers in it': { themes: [], name: ['x'] }, 'numbers that are not a list': { id: 'st003', name: ['x'] } };
    for (const k of Object.keys(how)) {
      const p = await open(SMALL, { bad: { 'fig-2019': how[k] } }); await type(p, 'fox'); const s = await see(p);
      ok('B failing file: ' + k + ' counts as not read: the rest is shown, with the message and 再試一次', s.line === '2026: ani001 | 年份不明: gen002' && /沒讀到|讀不到/.test(s.status) && s.retry >= 1, J([s.line, s.status, s.retry]));
      await p.done(); } }
  { // the next helping does not come
    const p = await open(LARGE, { bad: { 'fig-2024': 500 } }); await press(p, 's-page'); let s = await see(p);
    ok('B failing file: 顯示更多 into a file that fails keeps the list and offers 再試一次', s.ids.length >= 600 && s.ids[0] === 'ba0001' && s.retry >= 1, J([s.ids.length, s.status, s.retry, s.foot.slice(0, 60)]));
    bad = {}; await p.locator('[data-act="s-retry"]:visible').last().click(); await still(p); s = await see(p);
    ok('B failing file: … and goes on from there afterwards: the year that was missing comes on top of what was there, so nothing drops off the end', s.ids.length === 1120 && s.status === '' && s.retry === 0 && new Set(s.ids).size === 1120, J([s.ids.length, s.status, s.retry]));
    await p.done(); }

  /* ===== 15. the index does not come, or is not there ===== */
  { const p = await open(SMALL, { bad: { index: 404 }, raw: true }); await p.waitForFunction(() => /[^…]$/.test(document.querySelector('#sStatus').textContent)); let s = await see(p);
    ok('B no index (404): the page says that this site has no search lists, without 再試一次', /沒有/.test(s.status) && s.retry === 0 && s.ids.length === 0 && s.on, J([s.status, s.retry]));
    await p.evaluate(() => { location.hash = '#scan'; }); await p.waitForSelector('#formFind'); await p.fill('#findQ', 'st003'); await p.press('#findQ', 'Enter'); await card(p);
    ok('B no index (404): the number look-up still works', await p.locator('#results .match h2').textContent() === 'Will Byers'); await p.click('[data-tab="search"]'); await later(p, 200); s = await see(p);
    ok('B no index (404): coming back says the same and does not ask again and again', /沒有/.test(s.status) && seen.length === 1, J([s.status, seen]));
    await p.done(); }
  for (const [k, v] of [['cut', 'cut'], ['status 503', 503], ['not JSON', { text: 'oops' }]]) {
    const p = await open(SMALL, { bad: { index: v }, raw: true }); await p.waitForSelector('[data-act="s-retry"]:visible'); let s = await see(p); const m = s.status;
    await p.click('[data-act="s-retry"]:visible'); await later(p, 200); await p.waitForSelector('[data-act="s-retry"]:visible'); bad = {}; await p.click('[data-act="s-retry"]:visible'); await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length > 0); await still(p); s = await see(p);
    ok('B index fails (' + k + '): message and 再試一次; when it comes the page is as always', /讀不到|沒讀到/.test(m) && s.ids.length === 13 && s.status === '' && s.retry === 0 && seen.filter(n => n === 'index').length === 3, J([m, s.ids.length, s.status, seen]));
    await p.done(); }
  for (const [k, v] of [['null', { text: 'null' }], ['a list', []], ['an empty object', {}], ['another version', Object.assign({}, SMALL['browse/index.json'], { v: 99 })], ['no kinds', { v: 1 }], ['kinds of the wrong type', { v: 1, fig: 5, set: 'x', part: [] }]]) {
    const p = await open(SMALL, { bad: { index: v }, raw: true }); await p.waitForFunction(() => /[^…]$/.test(document.querySelector('#sStatus').textContent)); const s = await see(p);
    ok('B index of the wrong shape (' + k + '): a message, no list, no error, no other file asked for', s.status !== '' && s.ids.length === 0 && seen.every(n => n === 'index'), J([s.status, s.retry, seen]));
    await p.done(); }

  /* ===== 16. files that never answer ===== */
  { const p = await open(SMALL, { hold: ['fig-2010'], raw: true, before: async (x, pg) => { await pg.clock.install({ time: new Date('2026-12-27T10:00:00+08:00') }); } });
    await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length === 6, null, { timeout: 15000 }); await p.clock.pauseAt(new Date('2026-12-27T10:00:09+08:00')); let s = await see(p); const waiting = s.retry;
    await p.clock.runFor(14000); await p.waitForSelector('[data-act="s-retry"]:visible', { timeout: 10000 }).catch(() => {}); s = await see(p);
    ok('B silent file: after the 12 seconds the other data files get, it counts as not read: message and 再試一次', waiting === 0 && s.retry >= 1 && /沒讀到|讀不到/.test(s.status) && s.ids.length >= 6, J([waiting, s.retry, s.status, s.ids.length]));
    await p.done(); }

  /* ===== 17. junk ===== */
  { const evil = 'https://evil.example/', ix = { v: 1,
      fig: { n: 'many', none: {}, files: [['2026', 9], ['../../evil', 5], ['2025/../x', 1], [evil + 'a', 1], [2019, 4], null, '2018', ['2026', 9], ['20266', 1], ['', 1], ['01', 2], ['2001', 2], ['0', 1]], years: [[2026, 7], ['2001', 2], [2023, 7], [null, 1], {}, [1e9, 4], ['2026<b>', 2]],
        themes: [['<img src=x onerror=window.__x=1>', 3], [5, 5], null, ['City', 4], ['Neg', -4], ['Big', 1e308], [{ a: 1 }, 3], ['City', 9]] },
      set: 'nope', part: { n: null, files: [['2026', 5]], years: [[2026, 5]], cats: [['"><script>window.__x=2</script>', 2], ['Bricks', 1]], colors: [[4, 'Red', 'url(' + evil + 'c)', 2], [15, 'White"><b>x</b>', 'FFFFFF', 1], ['x', 'bad', '000000', 1], [1e9, 'Huge', '000000', 3], [72, 'Gray', 'red;background:url(//evil.example/d)', 1], null] } };
    const f26 = { themes: ['City', '<svg onload=window.__x=3>', 7, null], id: ['ok1', '<b>x</b>', 'a b', 'ok2', 'OK1', 5, null, 'ok3', 'ok4', '..', '__proto__', 'constructor', 'ok5'],
      name: ['Fine', 'tag', 'blank', '<img src=x onerror=window.__x=4>', 'again', 'num', 'nul', { a: 1 }, 'ok ok4', 'dots', 'proto', 'A builder', '\u202Eturned\u0007'],
      year: [2026, 2026, 2026, 2026, 2026, 2026, 2026, 2026, 1800, 2026, 2026, 2026, 2026], theme: [0, 0, 0, 1, 0, 0, 0, 99, 0, 0, 0, -1, 1.5], np: [1e308, -5, 'x', 12, 4, 4, 4, '7', 4, 4, 4, null, [3]], ns: [3], img: ['javascript:alert(1)', '', '', '//evil.example/x.png', '', '', '', 'sets/ok.jpg', '', '', '', '../../x.png', evil + 'y.png'] };
    const f0 = { id: ['zz1'], name: ['No year'] };      // most columns missing
    const pt = { cats: ['Bricks', '"><script>window.__x=2</script>'], cols: [[4, 'Red', 'url(' + evil + 'c)'], [15, 'White"><b>x</b>', 'FFFFFF'], 'nope', [77777, '<i>odd</i>', 'zzz']], id: ['7001', 'A"B', '7002', '7003', '7004', '7001'], name: ['Brick <b>bold</b>', 'quote', 'Two', 'Three', 'Four', 'double'], cat: [0, 0, 1, 'x', 9], y0: [2026, 2026, 2026, 2026, 2026, 2026], y1: [1990, 2026, 99999], ns: [1e308, 1, -1],
      col: [[0, 1, 2, 9, 0, 3, '1'], [0], 'x', [1]], ci: [['/../../x.png', 1e21, 5, -5, 0], [0], null, ['/javascript:alert(1)']] };
    const p = await open({ 'browse/index.json': ix, 'browse/fig-2026.json': f26, 'browse/fig-2001.json': { themes: ['City'], id: ['ok1', 'old1', 'old1'], name: ['same number as in 2026', 'Old one', 'twice'], year: [2001, 2001, 2001], theme: [0, 0, 0], np: [1, 1, 1], ns: [1, 1, 1], img: ['', '', ''] }, 'browse/fig-0.json': f0, 'browse/part-2026.json': pt }, {});
    let s = await see(p); await sortBy(p, '編號'); const t = await see(p);
    ok('B junk: only file names of the known pattern that the index lists are asked for (2026, 2001, 0), each once', J(seen.slice().sort()) === J(['fig-0', 'fig-2001', 'fig-2026', 'index']), J(seen));
    ok('B junk: rows with a number that is none, a repeated number or an impossible year are left out, the good ones are all there', J(t.ids) === J(['5', 'constructor', 'ok1', 'ok2', 'ok3', 'ok5', 'old1', 'zz1']), J(t.ids));
    const im = await p.evaluate(() => Array.from(document.querySelectorAll('#view-search img')).map(i => i.getAttribute('src')));
    ok('B junk: a picture can only come from the picture host, below its media folder (or, for a figure without one, the recognition service\'s picture of its number)', im.indexOf(small('sets/ok.jpg')) >= 0 && im.filter(u => u.indexOf(RB) === 0).length === 2 && im.every(u => isPic(u) && u.indexOf('..') < 0), J(im));
    ok('B junk: no address but #find=… on the cells, no tags from the data', await p.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).every(c => /^#find=[a-z0-9]+$/.test(c.getAttribute('href')))) && await p.locator('#view-search svg[onload], #view-search script, #sResults b').count() === 0);
    await press(p, 's-view'); const txt = await p.locator('#sResults').innerText(); for (const o of ['零件數', '出現套組數', '主題', '名稱', '已有零件數', '已有零件比例', '年份']) { await sortBy(p, o); s = await see(p); if (s.ids.length !== 8) break; await press(p, 's-dir'); }
    ok('B junk: the list writes the tag in a name as text and no NaN, undefined, Infinity or negative count; every order still lists the eight', /<img src=x onerror=window.__x=4>/.test(txt) && !/NaN|undefined|Infinity|null|\[object|-5/.test(txt) && s.ids.length === 8, J([s.ids.length, txt.slice(0, 300)]));
    ok('B junk: theme names with tags are only text on the chips', s.themes.some(x => x.indexOf('<img src=x onerror=window.__x=1>') === 0) && !s.themes.some(x => /NaN|-4|Infinity/.test(x)), J(s.themes));
    await p.click('[data-act="s-more"][data-which="theme"]'); await p.waitForSelector('#dlgPick[open]'); ok('B junk: … and in the window', await p.locator('#pickList img, #pickList svg').count() === 0 && await p.locator('#pickList .pick').count() >= 2); await p.keyboard.press('Escape'); await later(p, 100);
    await kind(p, 'set'); s = await see(p); ok('B junk: a kind without any files says that nothing is there', s.ids.length === 0 && !!s.empty, J([s.empty, s.status]));
    await kind(p, 'part'); await sortBy(p, '編號'); s = await see(p); ok('B junk: the good parts are there', J(s.ids) === J(['7001', '7002', '7003', '7004']), J(s.ids));
    for (const id of s.ids) { await cell(p, id).click(); await p.waitForSelector('#dlgPart[open]'); for (const b of await p.locator('#dlgPart [data-act="part-color"]').all()) await b.fastClick(); const w = await p.evaluate(() => { const d = document.querySelector('#dlgPart'); return [d.innerText, Array.from(d.querySelectorAll('img')).map(i => i.src), d.querySelectorAll('b, i, script').length, Array.from(d.querySelectorAll('.dot')).map(e => e.getAttribute('style'))]; });
      if (id === '7001') ok('B junk: a part made of junk opens its window: text stays text, no bad picture, no bad colour, years the right way round', /Brick <b>bold<\/b>/.test(w[0]) && w[2] === 0 && !w[1].some(u => u.indexOf(RB) !== 0) && !w[3].some(x => /url|evil/.test(x || '')) && !/NaN|undefined|Infinity|1990/.test(w[0]), J(w));
      await p.keyboard.press('Escape'); await later(p, 60); }
    await kind(p, 'fig'); s = await see(p);
    ok('B junk: nothing in the data was run, nothing was asked from anywhere else', s.x === undefined && !p.net.some(u => new URL(u).hostname !== 'localhost' && !isPic(u)) && !reqs.some(r => /evil/.test(r.url)), J([s.x, p.net.filter(u => new URL(u).hostname !== 'localhost' && !isPic(u))]));
    await p.done(); }

  /* ===== 18. pictures that do not load ===== */
  { const log = []; let full = 'ok';
    const p = await open(SMALL, { raw: true, before: async x => { await x.route('https://cdn.rebrickable.com/**', r => { const u = r.request().url(); log.push(u); if (/\/thumbs\//.test(u) || full === 'none' || /parts\/elements\//.test(u)) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }); }); } });
    await still(p); await p.waitForFunction(() => { const i = document.querySelector('#sResults .cell[data-id="ani001"] img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 10000 }); await later(p, 300);
    const src = await cell(p, 'ani001').locator('img').getAttribute('src'), n = log.filter(u => /ani001/.test(u));
    ok('B pictures: when the small version fails the full picture is asked for, once, and shown', src === RB + pic('ani001') && J(n) === J([small(pic('ani001')), RB + pic('ani001')]), J([src, n]));
    full = 'none'; log.length = 0; await kind(p, 'set'); await p.waitForFunction(() => document.querySelectorAll('#sResults .cell .ph').length >= 4, null, { timeout: 10000 }).catch(() => {}); await later(p, 300);
    const m = log.filter(u => /10-1\//.test(u) && !/110-1|810-1/.test(u)); ok('B pictures: when that fails too there is the placeholder, and no third request', await cell(p, '10-1').locator('.ph svg').count() === 1 && await cell(p, '10-1').locator('img').count() === 0 && J(m) === J([small(pic('10-1')), RB + pic('10-1')]), J(m));
    log.length = 0; await kind(p, 'part'); await p.waitForFunction(() => !document.querySelector('#sResults .cell[data-id="973c28h02pr4830"] img'), null, { timeout: 10000 }).catch(() => {}); await later(p, 200); const e = log.filter(u => /6252343/.test(u));
    ok('B pictures: one from parts/elements/ has no other version: one request, then the placeholder', J(e) === J([RB + 'parts/elements/6252343.jpg']) && await cell(p, '973c28h02pr4830').locator('.ph svg').count() === 1, J(e));
    await p.done(); }

  { // when the recognition service has no picture of the figure either
    const log = []; const p = await open(SMALL, { raw: true, before: async x => { await x.route('https://storage.googleapis.com/**', r => { log.push(r.request().url()); return r.fulfill({ status: 404, body: '' }); }); } });
    await still(p); await cell(p, 'sw0010a').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('#sResults .cell[data-id="sw0010a"] .ph svg'), null, { timeout: 10000 }).catch(() => {}); await later(p, 300);
    ok('B when that picture fails to load there is the placeholder, after one request', J(log.filter(u => /sw0010a/.test(u))) === J([SHOT('sw0010a')]) && await cell(p, 'sw0010a').locator('.ph svg').count() === 1, J(log));
    await p.done(); }
  { // a picture four times as high as wide lies wholly inside its frame, wherever it is shown
    const TALL = '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="400" viewBox="0 0 10 40"><rect width="10" height="40" fill="#e33"/></svg>', out = {};
    const p = await open(SMALL, { store: { collection: [{ id: 'st003', type: 'fig', name: 'Will', qty: 1, cond: 'U', img: RB + 'sets/fig-006407/60531.jpg' }] }, raw: true, before: async x => { await x.route('https://cdn.rebrickable.com/**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: TALL })); } }); await still(p);
    const inside = async (where, sel) => { await p.locator(sel).first().scrollIntoViewIfNeeded(); await p.waitForFunction(s => { const i = document.querySelector(s); return i && i.complete && i.naturalWidth > 0; }, sel, { timeout: 10000 }).catch(() => {}); out[where] = await p.evaluate(s => { const i = document.querySelector(s); if (!i) return 'no picture'; const a = i.getBoundingClientRect(), b = i.parentElement.getBoundingClientRect(), e = 1.5; return a.top >= b.top - e && a.left >= b.left - e && a.bottom <= b.bottom + e && a.right <= b.right + e && getComputedStyle(i).objectFit === 'contain' ? 'whole' : [a.width, a.height, b.width, b.height].map(Math.round).join(); }, sel); };
    await inside('grid', '#sResults .cell[data-id="st003"] img'); await press(p, 's-view'); await inside('list', '#sResults .cell[data-id="st003"] img'); await kind(p, 'part'); await cell(p, '32062').click(); await p.waitForSelector('#dlgPart[open]'); await inside('part window', '#dlgPart .pic img'); await p.keyboard.press('Escape'); await later(p, 100);
    await kind(p, 'set'); await cell(p, '75810-1').click(); await card(p); await inside('card', '#results .match > .thumb img'); await inside('figures in a set', '#results .flist img'); await p.click('[data-tab="collection"]'); await p.waitForSelector('#colList img'); await inside('collection', '#colList img');
    ok('B a tall picture is shown whole in the grid, the list, the part window, the card, the figures of a set and the collection', Object.keys(out).length === 6 && Object.keys(out).every(k => out[k] === 'whole'), J(out));
    await p.done(); }

  /* ===== 19. opened as a file ===== */
  { const html = await (await fetch(URL0 + 'index.html')).text(), at = path.join(OUT, 'fileB'); fs.mkdirSync(at, { recursive: true }); fs.writeFileSync(path.join(at, 'index.html'), html);
    reset(); cat.mode = 'on'; const x = await mk(); await x.route(u => u.protocol === 'file:', r => r.continue()); const p = await x.newPage(); watch(p); await p.goto(require('url').pathToFileURL(path.join(at, 'index.html')).href); await p.waitForTimeout(400); const s = await see(p);
    ok('B file://: the search page says that it has to be opened from the site', s.on && /檔案/.test(s.status) && s.ids.length === 0 && s.retry === 0, J([s.status, s.retry]));
    await x.close(); }

  /* ===== 20. who is asked ===== */
  { const p = await open(SMALL, { store: { collection: [{ id: 'st003', type: 'fig', name: 'Will', qty: 1, cond: 'U' }] } }), heads = [];
    p.on('request', r => { if (isPic(r.url())) heads.push(r.headers()); });
    await type(p, 'will byers'); await type(p, ''); await press(p, 's-scope'); await press(p, 's-scope'); await kind(p, 'set'); await type(p, '75810'); await kind(p, 'part'); await type(p, ''); await cell(p, '3001').click(); await p.waitForSelector('#dlgPart[open]'); await p.waitForTimeout(300);
    const own = [URL0, URL0 + 'manifest.webmanifest'], out = p.net.filter(u => own.indexOf(u.split('#')[0]) < 0 && u.indexOf(URL0 + 'data/') !== 0 && !/\/(icon[^/]*|apple-touch-icon)\.(svg|png)$/.test(u) && !isPic(u));
    ok('B privacy: searching asks this site\'s data files and the two picture stores, nobody else', out.length === 0 && p.net.some(u => u.indexOf(RB) === 0) && reqs.length === 0 && tw.hits.length === 0, J(out));
    ok('B privacy: what is typed is sent to nobody', !p.net.some(u => /will|byers/i.test(decodeURIComponent(u))), J(p.net.filter(u => /will|byers/i.test(u))));
    ok('B privacy: pictures are asked for without a referrer and without cookies', heads.length > 0 && heads.every(h => !h.referer && !h.cookie), J(heads.filter(h => h.referer || h.cookie).slice(0, 2)));
    ok('B privacy: no list file name but those of the index, in the whole run', every.filter(u => /\/data\/browse\//.test(u)).every(u => /\/data\/browse\/(index|(fig|set|part)-(\d{4}s?|0))\.json$/.test(u)), J(every.filter(u => /\/data\/browse\//.test(u) && !/\/data\/browse\/(index|(fig|set|part)-(\d{4}s?|0))\.json$/.test(u))));
    await p.done(); }

  /* ===== 21. things that change meanwhile ===== */
  { // the index and a list file need not be of the same day (the browser may still have yesterday's index): 600 promised for 2026, 300 there
    const F = site(BIG, SET, PART), ix = JSON.parse(J(F['browse/index.json'])); ix.fig.files[0][1] = 600; ix.fig.years.find(y => y[0] === 2026)[1] = 600; ix.fig.n += 300;
    const p = await open(Object.assign({}, F, { 'browse/index.json': ix }), { raw: true }); await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length >= 300); await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length >= 500, null, { timeout: 5000 }).catch(() => {});
    const s = await see(p); ok('B index and files differ: a newest file with fewer rows than the index promises does not leave the page waiting: the next file is read', s.ids.length === 500 && seen.indexOf('fig-2025') > 0 && !/讀取/.test(s.status + s.foot), J([s.ids.length, seen, s.status, s.foot.slice(0, 40), s.page]));
    await p.done(); }
  { // more rows than promised
    const F = site(BIG, SET, PART), ix = JSON.parse(J(F['browse/index.json'])); ix.fig.files[0][1] = 100; ix.fig.years.find(y => y[0] === 2026)[1] = 100; ix.fig.n -= 200;
    const p = await open(Object.assign({}, F, { 'browse/index.json': ix })); const s = await see(p); ok('B index and files differ: with more rows than promised the count on the page is that of the rows read', s.ids.length === 500 && s.heads.indexOf('2026=前 500 筆，共 1,120 款') === 0, s.heads);
    await p.done(); }
  { // a photo's result waits on the scan page while somebody looks at cards from the list
    const p = await open(SMALL, { hash: '#scan', raw: true }); await p.waitForSelector('#formFind'); await scanBy(p, () => pick(p)); const name = () => p.evaluate(() => { const h = document.querySelector('#results .match h2'); return h ? h.textContent : null; }), n0 = await name();
    await toSearch(p); await cell(p, 'st003').click(); await card(p); const t = await tail(p); await back(p, () => p.click('[data-act="row-back"]')); await p.click('[data-tab="scan"]'); await p.waitForFunction(() => location.hash === '#scan' && !document.querySelector('#view-scan').hidden); await later(p, 200);
    ok('B scan result: a card opened from the list ends with 回到搜尋 also while a result waits, and the result is still there afterwards', t === '回到搜尋' && !!n0 && await name() === n0 && await p.evaluate(() => document.querySelector('#stage').dataset.state) === 'shot', J([t, n0, await name()]));
    await p.done(); }
  { // the collection changes while 收藏 is on
    const p = await open(SMALL, { store: { collection: [{ id: 'sw0002', type: 'fig', name: 'Boba', qty: 1, cond: 'U' }, { id: 'st003', type: 'fig', name: 'Will', qty: 1, cond: 'U' }] } }); await press(p, 's-scope'); const s0 = await see(p); await p.click('[data-tab="collection"]'); await p.waitForSelector('#colList [data-act="dec"]');
    await p.click('[data-act="inc"][data-key="fig:sw0002"]'); await p.click('[data-act="dec"][data-key="fig:st003"]'); await askClick(p, 0); await p.waitForTimeout(400); const s = await toSearch(p);
    ok('B scope: what was changed on the 收藏 page counts on coming back (one entry gone, one with a new number)', s0.ids.length === 2 && s.line === '2026: sw0002' && await cell(p, 'sw0002').locator('.own').textContent() === '2', J([s0.line, s.line]));
    await cell(p, 'sw0002').click(); await p.waitForFunction(() => /^#find=/.test(location.hash)); await p.waitForTimeout(200); await back(p, () => p.goBack());
    const q = await p.context().newPage(); watch(q); await q.goto(URL0 + '#stats'); await q.evaluate(() => { localStorage.setItem('mfs.collection', JSON.stringify([{ id: 'hp001', type: 'fig', name: 'Harry', qty: 5, cond: 'U' }])); }); await p.waitForFunction(() => { const c = document.querySelectorAll('#sResults .cell'); return c.length === 1 && c[0].dataset.id === 'hp001'; }, null, { timeout: 5000 }).catch(() => {});
    const e = await see(p); ok('B scope: a change made in another tab of the browser shows at once', e.line === '2001: hp001', e.line);
    await p.done(); }
  { // gone before the 200 ms are over
    const p = await open(SMALL); await p.evaluate(() => { const i = document.querySelector('#sQ'); i.value = 'will'; i.dispatchEvent(new Event('input', { bubbles: true })); location.hash = '#collection'; }); await later(p, 400); const s = await toSearch(p);
    ok('B box: a text typed just before leaving counts on coming back', s.q === 'will' && s.line === '2019: st003', J([s.q, s.line])); ok('B page: heading and browser title are 搜尋', s.h1 === '搜尋' && /^搜尋/.test(s.title), J([s.h1, s.title]));
    await p.done(); }

  /* ===== 21b. details of the search page ===== */
  { // text: a theme's name, sizes, the words people add, Chinese names, special signs
    const FIG2 = FIG.concat([['lor001', 'Frodo', 0, 'The Hobbit and Lord of the Rings', 3, 1, pic('lor001')], ['pln001', 'Star Wars Fan', 0, 'City', 3, 1, pic('pln001')]]);
    const SET2 = SET.concat([['76487-1', '', 'Express & Platform 9¾ ™', 0, 'Harry Potter', 10, 1, pic('76487-1')]]);
    const P2 = [['3001pr1', 'Brick 2 x 4 with Print', 'Bricks', 2026, 2026, 1, [[4, 1]]], ['3002', 'Brick 2 x 3', 'Bricks', 2020, 2026, 9, [[4, 1]]], ['2456', 'Brick 2 x 6 without 4 studs', 'Bricks', 2020, 2026, 9, [[4, 1]]],
      ['6112', 'Brick 12 x 4', 'Bricks', 2020, 2026, 9, [[4, 1]]], ['4202', 'Plate 2 x 40', 'Plates', 2020, 2026, 9, [[4, 1]]], ['2x4lbl', 'Sticker 2x4 Label', 'Stickers', 2020, 2026, 1, [[4, 1]]],
      ['3001', 'Brick 2 x 4', 'Bricks', 1979, 2026, 5000, [[4, 300121]]], ['x40', 'Tile 2 x 4 № 21344', 'Tiles', 1979, 1979, 1, [[4, 1]]], ['x41', 'Plate 1 x 2 x 2/3', 'Plates', 1979, 1979, 1, [[4, 1]]]];
    const p = await open(site(FIG2, SET2, P2)), q = async (t, k) => { if (k) await kind(p, k); await type(p, t); return (await see(p)).ids.join(' '); };
    let a = await q('star wars'); ok('B text: the name of a theme finds what is in it, and what has the words in its name', a === 'sw0002 sw0010 sw0010a sw0585 pln001', a);
    a = [await q('star wars droid'), await q('DROID Star  Wars'), await q('city police'), await q('stranger droid')]; ok('B text: a theme\'s name and a word of the item\'s own name, in either order; a sub-theme counts too; every word has to be somewhere', J(a) === J(['sw0010a', 'sw0010a', 'cty2', '']), J(a));
    a = await q('lord of the rings'); ok('B text: when nothing else matches, words that are part of a theme\'s name are enough', a === 'lor001', a);
    a = [await q('星際大戰'), await q('星戰 droid'), await q('哈利波特'), await q('樂高 st003'), await q('LEGO will')]; ok('B text: common Chinese names stand for the English ones; LEGO and 樂高 in front do not count', J(a) === J(['sw0002 sw0010 sw0010a sw0585 pln001', 'sw0010a', 'hp001', 'st003', 'st003']), J(a));
    let s; await type(p, '蘋果'); s = await see(p); const say = await p.locator('#sResults .empty').innerText(); ok('B text: other Chinese words: says that the names are English instead of a bare "not found", and does not offer the same words elsewhere', s.empty === '找不到符合的人偶' && /目錄裡的名稱都是英文/.test(say) && !/裡找「/.test(say), say);
    a = [await q('platform 9¾', 'set'), await q('9 3/4'), await q('9¾ ™'), await q('9¾™')]; ok('B text: ¾ and ™ are found as they are in the name', a[0] === '76487-1' && a[2] === '76487-1', J(a));
    a = [await q('№ 21344', 'part'), await q('2x4'), await q('2 × 4'), await q('2*4'), await q('brick 2 x 4'), await q('1x2x2/3')];
    ok('B text: a size is one thing however it is written (2x4, 2 × 4, 2*4), and not part of 12 x 4 or 2 x 40', a[0] === 'x40' && a[1] === '3001pr1 2x4lbl 3001 x40' && a[2] === '3001pr1 3001 x40' && a[3] === a[2] && a[4] === '3001pr1 3001' && a[5] === 'x41', J(a));
    await p.done(); }

  { // more than sixty matches: what is called exactly that comes first (the plain brick, not the newest print on it)
    const P2 = []; for (let i = 1; i <= 70; i++) P2.push(['3001pr' + i, 'Brick 2 x 4 with Print ' + i, 'Bricks', 2026, 2026, 1, [[4, 1]]]);
    P2.push(['3001', 'Brick 2 x 4', 'Bricks', 1979, 2026, 5000, [[4, 300121]]]);
    const p = await open(site(FIG, SET, P2)); await kind(p, 'part'); await type(p, 'brick 2x4'); let s = await see(p);
    ok('B text: among many matches the one whose name is exactly the text has its own group in front, with its own count and the total', s.groups[0].t === '名稱相符' && s.groups[0].n === '1 款，共 71 款' && s.groups[0].ids.join() === '3001' && s.groups[1].t === '2026' && s.ids.length === 71 && new Set(s.ids).size === 71, J([s.heads, s.ids.length]));
    await type(p, 'print 7'); s = await see(p); ok('B text: … and not when there are few', s.groups[0].t === '2026', s.heads);
    await p.done(); }

  { // nothing found: the other kinds are one press away
    const p = await open(SMALL); await type(p, '75810'); let s = await see(p); const names = await p.evaluate(() => Array.from(document.querySelectorAll('#sResults .empty .btn')).map(e => e.textContent + '/' + e.dataset.key));
    ok('B nothing found: buttons look for the same text among the other two kinds', names[0] === '在套組裡找「75810」/set' && names[1] === '在零件裡找「75810」/part' && s.links === '用編號查「75810」→#find=75810', J([names, s.links]));
    await p.locator('#sResults [data-act="s-kind"]').first().click(); await still(p); s = await see(p);
    ok('B nothing found: pressing one changes the kind, keeps the text and leaves the focus on the page', s.kind === 'set' && s.q === '75810' && s.ids.join() === '75810-1' && /^INPUT|^A=/.test(s.focus), J([s.kind, s.q, s.ids, s.focus]));
    await p.done(); }
  { // a part's number typed into the number box of the scan page
    const p = await open(SMALL, { hash: '#find=3001', raw: true }); await card(p); await p.click('#results a[href^="#search="]'); await p.waitForFunction(() => location.hash === '#search'); await still(p); let s = await see(p);
    ok('B number box: a number that is neither a figure nor a set leads to the parts, where it is found', s.kind === 'part' && s.q === '3001' && s.groups[0].t === '編號相符' && s.groups[0].ids.join() === '3001', J([s.kind, s.q, s.heads]));
    await kind(p, 'set'); s = await see(p); ok('B number box: … and a number just looked up in vain is not offered for looking up again', s.empty === '找不到符合的套組' && s.links === '', J([s.empty, s.links]));
    await p.done(); }

  { // 收藏: what is in the collection but not in the catalogue
    const collection = [{ id: 'st003', type: 'fig', name: 'Will', qty: 1, cond: 'U' }, { id: '3001old', type: 'part', name: 'Own part', qty: 1, cond: 'U' }, { id: 'zz1', type: 'part', name: 'Another', qty: 1, cond: 'U' }, { id: '3626bpr0001', type: 'part', name: 'Head', qty: 1, cond: 'U' }];
    const p = await open(SMALL, { store: { collection } }); await press(p, 's-scope'); let s = await see(p);
    ok('B 收藏: the box says that only the collection is searched, and there is no note when every number is in the catalogue', await p.locator('#sQ').getAttribute('placeholder') === '在收藏裡搜尋' && s.ids.join() === 'st003' && !/不在這份目錄裡/.test(s.foot), J([s.ids, s.foot]));
    await kind(p, 'part'); s = await see(p); ok('B 收藏: below the list it says how many numbers of the collection the catalogue does not have, with the way to them', s.ids.join() === '3626BPR0001' && /收藏裡還有 2 種零件的編號不在這份目錄裡/.test(s.foot) && await p.locator('#sResults .sfoot a[href="#collection"]').count() === 1, s.foot);
    await kind(p, 'set'); s = await see(p); const say = await p.locator('#sResults .empty').innerText();
    ok('B 收藏: with nothing of this kind it names the collection, and offers the whole catalogue and the scan page instead of 清除篩選', s.empty === '收藏裡找不到符合的套組' && /看整個目錄/.test(say) && s.links === '去掃描→#scan' && s.clear === 0, J([say, s.links]));
    await p.click('#sResults [data-act="s-scope"]'); await still(p); s = await see(p); ok('B 收藏: 看整個目錄 lists the catalogue again and the focus stays on the page', s.scope === '目錄/false' && s.ids.length === SET.length && s.focus !== 'BODY', J([s.scope, s.ids.length, s.focus]));
    await p.done(); }

  { // years: the way back
    const p = await open(SMALL); await years(p, 2010, 2019); let s = await see(p), first = s.themes[0];
    await p.locator('#sThemes [data-act="s-years"]').click(); await still(p); const t = await see(p);
    ok('B years: while they are narrowed a chip in front says which, and pressing it takes them all back', first === '[2010–2019]' && t.themes[0] !== first && t.y === '1978-2026' && t.years === '' && t.ids.length === FIG.length && t.focus !== 'BODY', J([first, t.themes[0], t.y, t.ids.length, t.focus]));
    await p.done(); }

  { // the part window and the picker: Back closes them; the colour is remembered
    const p = await open(SMALL), notes = () => p.evaluate(() => (JSON.parse(localStorage.getItem('mfs.collection')) || []).map(r => r.id + ':' + r.qty + ':' + (r.note || '')).join('|'));
    await kind(p, 'part'); const len = await p.evaluate(() => history.length);
    await cell(p, '32062').click(); await p.waitForSelector('#dlgPart[open]'); await p.goBack(); await later(p, 200); let s = await see(p);
    ok('B part: Back closes the window and stays on the list', await p.locator('#dlgPart[open]').count() === 0 && s.on && s.kind === 'part' && /^(#search)?$/.test(s.hash) && s.ids.length === PART.length, J([s.on, s.hash, s.ids.length]));
    for (let i = 0; i < 3; i++) { await cell(p, '32062').click(); await p.waitForSelector('#dlgPart[open]'); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('#dlgPart').open); await later(p, 200); }
    ok('B part: opening and closing it takes no place in the history of the browser', await p.evaluate(() => history.length) <= len + 1 && !(await p.evaluate(() => (history.state || {}).dlg)), String(await p.evaluate(() => history.length) - len));
    const hues = async n => { await cell(p, '32062').click(); await p.waitForSelector('#dlgPart[open]'); await p.locator('#partBody [data-act="part-color"]').nth(n).click(); await later(p, 100); await p.click('#dlgPart [data-act="part-add"]'); await p.waitForFunction(() => !document.querySelector('#dlgPart').open); await later(p, 200); };
    await hues(1); const n1 = await notes(); await hues(2); const n2 = await notes(); await hues(1); const n3 = await notes();
    ok('B part: the colour that was chosen goes into the note, each colour once', n1 === '32062:1:顏色：Red' && n2 === '32062:2:顏色：Red、Dark Bluish Gray' && n3 === '32062:3:顏色：Red、Dark Bluish Gray', J([n1, n2, n3]));
    await p.click('.tabbar a[data-tab="collection"]'); await p.waitForSelector('#colList .item'); const onCard = await p.evaluate(() => (document.querySelector('#colList .item .hue') || {}).textContent); await p.click('.tabbar a[data-tab="search"]'); await still(p);
    ok('B part: the card in the collection names the colours', onCard === 'Red、Dark Bluish Gray', String(onCard));
    await hues(0); await p.click('#toast button'); await later(p, 200); const n4 = await notes(); ok('B part: 復原 takes the colour out of the note again', n4 === n3, n4);
    await p.evaluate(() => { const r = JSON.parse(localStorage.getItem('mfs.collection')); r[0].note = '盒子三'; localStorage.setItem('mfs.collection', JSON.stringify(r)); }); await p.reload(); await still(p); await kind(p, 'part'); await hues(0); const n5 = await notes();
    ok('B part: … below what has been written there', n5 === '32062:4:盒子三\n顏色：Black', J(n5));
    await kind(p, 'fig'); await p.click('#sThemes [data-act="s-more"]'); await p.waitForSelector('#dlgPick[open]'); await p.goBack(); await later(p, 200); s = await see(p);
    ok('B picker: Back closes it as well', await p.locator('#dlgPick[open]').count() === 0 && s.on && s.ids.length === FIG.length, J([s.on, s.ids.length]));
    await p.done(); }

  { // the way back at the top of a card
    const p = await open(SMALL, { store: { collection: [{ id: 'st003', type: 'fig', name: 'Will', qty: 1, cond: 'U' }] } }), top = () => p.evaluate(() => { const b = document.querySelector('#btnBack'); return b.hidden ? 'none' : b.getAttribute('aria-label'); });
    const at0 = await top(); await cell(p, 'st003').click(); await card(p); const at1 = await top();
    await p.click('#results a[href="#find=75810-1"]'); await card(p); const at2 = [await top(), await tail(p)];
    await p.reload(); await card(p); const at3 = [await top(), await tail(p)];
    await p.click('#btnBack'); await card(p); const at4 = [await p.evaluate(() => location.hash), await top(), await tail(p)];
    const s = await back(p, () => p.click('#btnBack')), at5 = await top();
    ok('B card: one opened from the list has the way back beside the title: 回到搜尋, 返回上一款 one level further in; also after a reload; nowhere else', at0 === 'none' && at1 === '回到搜尋' && at2[0] === '返回上一款' && at3[0] === at2[0] && at4[0] === '#find=st003' && at4[1] === '回到搜尋' && at5 === 'none' && s.ids.length === FIG.length, J([at0, at1, at2, at3, at4, at5]));
    ok('B card: … and 回到搜尋 stands at the end of every one of them', /回到搜尋/.test(at2[1]) && !/回到掃描/.test(at2[1]) && at3[1] === at2[1] && /回到搜尋/.test(at4[2]), J([at2, at3, at4]));
    await p.evaluate(() => { location.hash = '#find=st003'; }); await card(p); const typed = [await top(), await tail(p)];
    ok('B card: a number that did not come from the list has neither', typed[0] === 'none' && /回到掃描/.test(typed[1]), J(typed));
    await p.done(); }

  { // one press of the round button from anywhere, and never by itself
    const gum = async x => x.addInitScript(() => { window.__gum = 0; const m = navigator.mediaDevices, f = m.getUserMedia.bind(m); m.getUserMedia = c => { window.__gum++; window.__at = performance.now(); return f(c); }; });
    const p = await open(SMALL, { before: gum }), cam = () => p.evaluate(() => ({ hash: location.hash, stage: document.querySelector('#stage').dataset.state, asked: window.__gum, card: !!document.querySelector('#resHead') }));
    const live = () => p.waitForFunction(() => document.querySelector('#stage').dataset.state === 'live', null, { timeout: 8000 }).catch(() => {}), out = [];
    for (const from of ['list', 'card', 'card then 統計', 'card then 搜尋', 'collection']) {
      if (/^card/.test(from)) { await cell(p, 'st003').click(); await card(p); }
      if (/統計/.test(from)) { await p.click('[data-tab="stats"]'); await p.waitForFunction(() => location.hash === '#stats'); }
      if (/搜尋/.test(from)) await toSearch(p);
      if (from === 'collection') { await p.click('[data-tab="collection"]'); await p.waitForFunction(() => location.hash === '#collection'); }
      const n = (await cam()).asked; await p.click('.tabbar a.scan'); await live(); const c = await cam(); out.push([from, c.hash, c.stage, c.asked - n, c.card]);
      await p.click('[data-act="cam-stop"]'); await p.waitForFunction(() => document.querySelector('#stage').dataset.state === 'idle'); await toSearch(p);
    }
    ok('B one press of the round button ends at the viewfinder: from the list, a card, another page with a card put away, the collection', out.length === 5 && out.every(o => o[1] === '#scan' && o[2] === 'live' && o[3] === 1 && !o[4]), J(out));
    const n = (await cam()).asked, quiet = [];
    await p.goto(URL0 + '#scan'); await later(p, 400); quiet.push((await cam()).asked);
    await cell(p, 'st003').count(); await toSearch(p); await cell(p, 'st003').click(); await card(p); await p.goBack(); await later(p, 300); await p.goBack(); await later(p, 400); quiet.push([(await cam()).asked, (await cam()).hash]);
    ok('B an address and the Back button never start it', quiet[0] === n && quiet[1][0] === n && quiet[1][1] === '#scan', J([n, quiet]));
    // a scan with a result, and one that is still running: only the page changes
    await scanBy(p, () => pick(p)); await toSearch(p); await p.click('.tabbar a.scan'); await later(p, 600); const kept = await cam(), wasHead = await p.locator('#resHead').textContent();
    await toSearch(p); await cell(p, 'st003').click(); await card(p); await p.click('.tabbar a.scan'); await later(p, 600); const again = await cam();
    ok('B with a photo and its result there it only shows them, also when a card was opened in between', kept.asked === n && kept.card && kept.stage !== 'live' && again.asked === n && again.card && await p.locator('#resHead').textContent() === wasHead, J([n, kept, again, wasHead]));
    await p.done(); }

  { // the 搜尋 tab on the search page
    const p = await open(LARGE, { ctx: { viewport: { width: 390, height: 600 } } }); await p.evaluate(() => window.scrollTo(0, 3000)); await later(p, 100); const s = await see(p);
    await p.click('[data-tab="search"]'); await p.waitForFunction(() => window.scrollY < 5, null, { timeout: 4000 }).catch(() => {}); const t = await see(p);
    ok('B tab: 搜尋 pressed on the search page goes to the top and adds nothing to the history', s.top > 2000 && t.top < 5 && t.len === s.len && t.on, J([s.top, t.top, t.len - s.len]));
    await p.done(); }

  { // text typed before the page's script has run
    const p = await open(SMALL, { raw: true, before: async (x, pg) => { await pg.route(u => u.pathname === '/' || /index\.html$/.test(u.pathname), async r => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace('<input id="sQ"', '<input value="will" id="sQ"') }); }); } });
    await still(p); const s = await see(p); ok('B text: what was typed before the page was ready is searched for', s.q === 'will' && s.ids.join() === 'st003', J([s.q, s.ids]));
    await p.done(); }

  { // files that are lost: the years behind them are still listed, and coming back online asks again
    const p = await open(SMALL, { bad: { 'fig-2019': 500 }, raw: true }); await p.waitForFunction(() => document.querySelectorAll('#sResults [data-act="s-retry"]').length > 0); await later(p, 300); let s = await see(p);
    ok('B lost files: one lost year is skipped, the older ones are listed, and it says so above and below', J(s.groups.map(g => g.t)) === J(['2026', '2010', '2009', '2001', '1978', '年份不明']) && /可能不完整/.test(s.status) && /中間有幾年的資料沒讀到/.test(s.foot) && s.retry === 2, J([s.heads, s.status, s.retry]));
    bad = {}; const n = seen.length; await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForFunction(() => /^2019/.test((document.querySelectorAll('#sResults .sg')[1] || {}).textContent || ''), null, { timeout: 6000 }).catch(() => {}); s = await see(p);
    ok('B lost files: when the device is online again the lost one is read without being asked, and no other', J(seen.slice(n)) === J(['fig-2019']) && s.ids.length === FIG.length && s.retry === 0, J([seen.slice(n), s.heads, s.retry]));
    await p.done(); }
  { const all = Object.assign({}, ...manyFiles.slice(1).map(f => ({ [f]: 'cut' }))), p = await open(MANY, { bad: all }); await p.click('#sResults [data-act="s-page"]'); await p.waitForFunction(() => !!document.querySelector('#sResults [data-act="s-retry"]')); await later(p, 400);
    const s = await see(p); ok('B lost files: after three lost ones it stops asking for the next (the ones already on their way excepted)', seen.length > 4 && seen.length <= 8 && manyFiles.length === 13 && /後面的資料沒讀到/.test(s.foot), J([seen, s.foot]));
    bad = {}; await p.locator('#sResults [data-act="s-retry"]').click(); await still(p); const t = await see(p); ok('B lost files: 再試一次 at the end goes on from there and does not jump to the top', t.ids.length === LONG.length && t.focus === 'A=' + LONG[520][0], J([t.ids.length, t.focus]));
    await p.done(); }
  { const p = await open(SMALL, { bad: { 'fig-2026': 'cut', 'fig-2019': 'cut', 'fig-2010': 'cut' }, raw: true }); await p.waitForFunction(() => /[^…]$/.test(document.querySelector('#sStatus').textContent)); await later(p, 300); const s = await see(p);
    ok('B lost files: with nothing read at all it says that, not "nothing found"', s.status === '目錄資料沒讀到，可能是網路不穩。' && s.empty === null && s.ids.length === 0 && s.retry === 1, J([s.status, s.empty, s.retry]));
    await p.done(); }
  { // a big file on a slow line: twelve seconds without anything new is the limit, not twelve seconds in all
    const p = await open(SMALL, { hold: ['part-2026'], raw: true, before: async (x, pg) => { await pg.clock.install({ time: new Date('2026-12-27T10:00:00+08:00') });
      await pg.addInitScript(body => { const f = window.fetch; window.fetch = function (u, i) { if (!/part-2026/.test(String(u))) return f.apply(this, arguments);
        return Promise.resolve(new Response(new ReadableStream({ start(c) { window.__more = n => { c.enqueue(new TextEncoder().encode(body.slice(n * 40, n * 40 + 40))); if (n * 40 + 40 >= body.length) c.close(); }; i.signal.addEventListener('abort', () => { window.__cut = true; c.error(new DOMException('x', 'AbortError')); }); } }))); }; }, J(SMALL['browse/part-2026.json'])); } });
    await p.waitForSelector('#sResults .cell'); await p.click('#sKinds label:has(input[value="part"])'); await p.waitForFunction(() => !!window.__more); const pieces = Math.ceil(J(SMALL['browse/part-2026.json']).length / 40);
    for (let i = 0; i < pieces; i++) { await p.clock.runFor(9000); await p.evaluate(n => window.__more(n), i); await p.waitForTimeout(30); }
    await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length > 0, null, { timeout: 5000 }).catch(() => {}); const s = await see(p), cut = await p.evaluate(() => !!window.__cut);
    ok('B slow files: one that keeps coming, nine seconds apart, is read to its end', pieces > 4 && !cut && s.kind === 'part' && s.groups[0].ids.join() === '3070pr1,11000' && s.retry === 0, J([pieces, cut, s.heads, s.status]));
    await p.done(); }

  { // pictures: many small ones that fail do not make the page ask for the big ones; online again, they are asked for once more
    const log = []; let down = true;
    const p = await open(LARGE, { raw: true, before: async x => { await x.route('https://cdn.rebrickable.com/**', r => { log.push(r.request().url()); return down ? r.abort('failed') : r.fulfill({ status: 200, contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>' }); }); } });
    await still(p); for (let y = 0; y < 9000; y += 500) { await p.evaluate(v => window.scrollTo(0, v), y); await later(p, 120); } await later(p, 600);
    const little = log.filter(u => /\/thumbs\//.test(u)).length, big = log.filter(u => !/\/thumbs\//.test(u)).length; ok('B pictures: when small ones keep failing the page stops asking for the full ones', little > 60 && big > 0 && big <= 40, J([little, big]));
    down = false; await p.evaluate(() => window.scrollTo(0, 0)); await later(p, 200); const n = log.length, ph0 = await p.locator('#sResults .ph').count(); await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForFunction(() => { const c = document.querySelector('#sResults .cell'); return !c.querySelector('.ph') && c.querySelector('img') && c.querySelector('img').naturalWidth > 0; }, null, { timeout: 6000 }).catch(() => {});
    const ph1 = await p.locator('#sResults .ph').count(); ok('B pictures: online again, the ones that failed are asked for once more and appear', ph0 > 60 && ph1 === 0 && log.length > n, J([ph0, ph1, log.length - n]));
    await p.done(); }

  { // tiles without a picture say what they are; long numbers are sorted as numbers; a folded 編號相符 does not stay folded for the next text
    const P2 = PART.concat([['10101280', 'Sticker A', 'Stickers', 0, 0, 1, [[4, 0]]], ['1010118991', 'Sticker B', 'Stickers', 0, 0, 1, [[4, 0]]]]), p = await open(site(FIG, SET, P2)); await kind(p, 'set');
    const w = await cell(p, '700-1').evaluate(e => { const c = getComputedStyle(e, '::before'); return [c.content, c.position, e.textContent.trim()]; }); ok('B tiles: one without a picture shows its number and name (drawn by the style sheet, so that it is not read twice)', /700-1 Gift Package/.test(w[0]) && w[2] === '', J(w));
    await kind(p, 'part'); await sortBy(p, '編號'); let s = await see(p); ok('B sort by number: also numbers of nine and ten digits', s.ids.indexOf('10101280') < s.ids.indexOf('1010118991') && s.ids.indexOf('32062') < s.ids.indexOf('10101280'), J(s.ids));
    await kind(p, 'fig'); await type(p, 'st003'); await p.click('#sResults .sg button'); await still(p); const shut0 = (await see(p)).groups[0].open; await type(p, 'sw0002'); s = await see(p); ok('B groups: 編號相符 folded for one number is open for the next', shut0 === 'false' && s.groups[0].open === 'true' && s.ids[0] === 'sw0002', J([shut0, s.heads]));
    await p.done(); }

  { // the year slider: a second finger, and a drag that is taken away
    const p = await open(SMALL), at = await p.evaluate(() => { const r = document.querySelector('#sRange').getBoundingClientRect(); return [r.left, r.top + 34, r.width]; });
    const fire = (type, id, f) => p.evaluate(([t, i, x, y]) => { document.querySelector('#sRange').dispatchEvent(new PointerEvent(t, { pointerId: i, pointerType: 'touch', isPrimary: i === 1, button: 0, buttons: 1, clientX: x, clientY: y, bubbles: true, cancelable: true })); }, [type, id, at[0] + at[2] * f, at[1]]);
    const y = async () => (await see(p)).y; await fire('pointerdown', 1, 0.03); await fire('pointermove', 1, 0.4); const one = await y(); await fire('pointermove', 2, 0.9); await fire('pointerup', 2, 0.9); const two = await y(); await fire('pointermove', 1, 0.5); const three = await y();
    ok('B years: a second finger on the slider does not move the handle and does not end the drag', one !== '1978-2026' && two === one && three !== one, J([one, two, three]));
    await fire('lostpointercapture', 1, 0.5); await later(p, 300); const four = await y(); ok('B years: a drag that is taken away leaves the years as they were', four === '1978-2026', four);
    await p.done(); }

  { // a photo pasted on another page; a scan given up for a card
    const p = await open(SMALL); const paste = () => p.evaluate(b64 => { const d = new DataTransfer(), a = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); d.items.add(new File([a], 'x.png', { type: 'image/png' })); document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, png.toString('base64'));
    const n = reqs.length; await paste(); await p.waitForFunction(() => location.hash === '#scan' && !!document.querySelector('#resHead'), null, { timeout: 8000 }).catch(() => {}); ok('B paste: a picture pasted on the search page is scanned, like one dropped there', reqs.length === n + 1 && await p.evaluate(() => location.hash) === '#scan', J([reqs.length - n, await p.evaluate(() => location.hash)]));
    await p.done(); }

  /* ===== 21c. what the last review found ===== */
  { // text: one word of a theme's name
    const FIG2 = FIG.concat(Array.from({ length: 70 }, (_, i) => ['sh' + String(i + 1).padStart(4, '0'), i % 20 ? 'Hero ' + (i + 1) : 'Marvel Fan ' + (i + 1), 2024 - i % 3, 'Super Heroes Marvel', 3, 1, pic('sh' + i)]));
    const p = await open(site(FIG2, SET, PART)), q = async t => { await type(p, t); return see(p); };
    let a = []; for (const t of ['stranger', 'stran', 'wars droid', 'the clone', 'episode', 'fox the']) a.push((await q(t)).ids.join(' '));
    ok('B text: a word of a theme\'s name finds that theme, from four letters on the beginning of it is enough, together with a word of the name or not', J(a) === J(['st003 st010', 'st003 st010', 'sw0010a', 'sw0585', 'sw0002 sw0010', '']), J(a));
    let s = await q('marvel'); const first = Array.from({ length: 70 }, (_, i) => i).filter(i => !(i % 20)).length;
    ok('B text: when most are found by their theme, the ones with the word in their name stand in front in a group of their own', s.groups[0].t === '名稱相符' && s.groups[0].n === first + ' 款，共 70 款' && s.groups[0].ids.length === first && s.groups[1].t === '2024' && s.ids.length === 70 && new Set(s.ids).size === 70, s.heads);
    await sortBy(p, '名稱'); s = await see(p); ok('B text: … also in an order without groups', s.groups.map(g => g.t).join() === '名稱相符,其他結果' && s.groups[1].n === 70 - first + ' 款', s.heads);
    await p.done(); }
  { // what is called that stands in front, also in a list of a few dozen; not when it all fits on a screen
    const FIG2 = FIG.concat(Array.from({ length: 14 }, (_, i) => ['of' + String(i + 1).padStart(3, '0'), 'Pen ' + (i + 1), 2026, 'Office Supplies', 1, 1, pic('of' + i)]), [['ot001', 'The Office Boss', 2020, 'Ideas', 1, 1, pic('ot001')], ['ot002', 'Backoffice Clerk', 2021, 'Ideas', 1, 1, pic('ot002')]]),
      TH = [['th001', 'Denethor', 2026, 'Hobbit', 1, 1, pic('th001')], ['th002', 'Thor, Bare Arms', 2025, 'Marvel', 1, 1, pic('th002')], ['th003', 'Thorin', 2024, 'Hobbit', 1, 1, pic('th003')], ['th004', "Thor's Hammer Man", 2023, 'Marvel', 1, 1, pic('th004')], ['sm001', 'Spider-Man 2099', 2022, 'Marvel', 1, 1, pic('sm001')], ['im001', 'Iron Man', 2022, 'Marvel', 1, 1, pic('im001')], ['sp001', 'Moon Walker', 2021, 'Space', 1, 1, pic('sp001')]],
      SET2 = SET.concat([['71360-1', '', 'Adventures with Mario', 2020, 'Super Mario', 231, 0, pic('71360-1')]]);
    const p = await open(site(FIG2.concat(TH), SET2, PART)), q = async t => { await type(p, t); return see(p); };
    let s = await q('office'); ok('B text: in a list of more than twelve the one that has the word in its name stands in front; the word inside another one does not count for that', s.groups[0].t === '名稱相符' && s.groups[0].ids.join(' ') === 'ot001 cty2' && s.ids.length === 17 && s.groups[1].t === '2026', s.heads);
    await years(p, 1978, 2025); s = await q('office'); ok('B text: … and a list that fits on a screen stays by year', s.heads === '2021=1 款，共 3 款 | 2020=1 款 | 2010=1 款', s.heads); await p.evaluate(() => { const K = sea.cat.fig, st = sea.st.fig; st.y0 = K.min; st.y1 = K.max; sChanged(); }); await still(p);
    const a = []; for (const t of ['雷神', 'thor', 'spiderman', 'spider man', '蜘蛛人偶', '鋼鐵人偶', '太空人偶', '蜘蛛人・2099', 'starwars droid']) a.push((await q(t)).ids.join(' '));
    ok('B text: a Chinese name is the whole English word (雷神 is Thor, not Denethor or Thorin); what people type in English still finds parts of words', a[0] === 'th002 th004' && a[1] === 'th001 th002 th003 th004', J(a.slice(0, 2)));
    ok('B text: spiderman and starwars are found without the hyphen and the space; X人偶 is read as X人 or as X, whichever is a name', J(a.slice(2)) === J(['sm001', 'sm001', 'sm001', 'im001', 'sp001', 'sm001', 'sw0010a']), J(a.slice(2)));
    const all = FIG2.length + TH.length, b = []; for (const t of ['人偶', '樂高人偶', 'LEGO 積木']) b.push((await q(t)).ids.length); ok('B text: 人偶 or 樂高人偶 alone is the whole list', b.every(n => n === all), J([b, all]));
    s = await q('瑪利歐'); const names = await p.evaluate(() => Array.from(document.querySelectorAll('#sResults .empty .btn')).map(e => e.textContent)), say = await p.locator('#sResults .empty').innerText();
    ok('B nothing found: a Chinese name the page knows is offered for the other kinds, and nobody is told to type English', names[0] === '在套組裡找「瑪利歐」' && !/都是英文/.test(say), J([names, say]));
    await p.locator('#sResults [data-act="s-kind"]').first().click(); await still(p); s = await see(p); ok('B nothing found: … and is found there', s.kind === 'set' && s.ids.join() === '71360-1', J([s.kind, s.ids]));
    await p.done(); }

  { // the first heading: its own number and that of the whole list
    const p = await open(SMALL); await type(p, 'fox'); let s = await see(p); ok('B notes: two hits of two years: the first heading says 1 款，共 2 款, not that both are of that year', s.heads === '2026=1 款，共 2 款 | 年份不明=1 款', s.heads);
    await type(p, 'stranger things'); s = await see(p); ok('B notes: … and with one heading only the total', s.heads === '2019=共 2 款', s.heads);
    await p.done(); }

  { // the newest year could not be read: the first heading that is drawn has its own number
    const p = await open(SMALL, { bad: { 'fig-2026': 'cut' } }); await type(p, 'e'); await type(p, ''); const s = await see(p); ok('B notes: with the newest year lost, the first heading on the page says the number of its own year', s.groups[0].t === '2019' && s.groups[0].n.indexOf('2 款，共 ') === 0, s.heads);
    await p.done(); }

  { // a long text without a break, with nothing found
    const bad = [];
    for (const w of [390, 320]) { const p = await open(SMALL, { ctx: { viewport: { width: w, height: 700 } } });
      for (const t of ['https://www.bricklink.com/v2/catalog/catalogitem.page?M=sw0001a', 'W'.repeat(60), '1'.repeat(40), 'sw' + '9'.repeat(30)]) { await type(p, t); const s = await see(p), out = await p.evaluate(() => Array.from(document.querySelectorAll('#sResults .btn')).filter(e => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || e.scrollWidth > e.clientWidth + 1; }).length); if (s.over > 0 || out || !s.empty) bad.push([w, t.slice(0, 20), s.over, out, s.empty]); }
      await p.done(); }
    ok('B nothing found: a pasted address or a long word does not make the page wider than the screen, the buttons break it', bad.length === 0, J(bad)); }

  { // a history entry left over from a window that is no longer open
    const p = await open(SMALL), shown = () => p.evaluate(() => document.querySelector('#dlgPart').open), one = async id => { await cell(p, id).click(); await p.waitForSelector('#dlgPart[open]'); await later(p, 80); };
    await kind(p, 'part'); await one('32062'); await p.reload(); await still(p); const st0 = await p.evaluate(() => (history.state || {}).dlg || ''); await kind(p, 'part'); await one('3001'); await p.goBack(); await later(p, 250); const a = await shown(), on = (await see(p)).on;
    ok('B part: after a reload with the window open, the next one closes with one Back', st0 === '' && !a && on, J([st0, a, on]));
    await one('32062'); await p.goBack(); await later(p, 250); await p.goForward(); await later(p, 250); const st1 = await p.evaluate(() => (history.state || {}).dlg || ''), b = await shown(); await one('3001'); await p.goBack(); await later(p, 250); const c = await shown(), s = await see(p);
    ok('B part: … and the same after Back and Forward', st1 === '' && !b && !c && s.on && s.kind === 'part', J([st1, b, c, s.on]));
    await p.done(); }

  { // the lower 再試一次, when what was missing fills a gap and the list does not get longer
    const p = await open(LARGE, { bad: { 'fig-2024': 'cut' } }); await press(p, 's-page'); let s = await see(p); const n0 = s.ids.length, r0 = await p.locator('#sResults .sfoot [data-act="s-retry"]').count(); delete bad['fig-2024'];
    await p.locator('#sResults .sfoot [data-act="s-retry"]').focus(); await p.keyboard.press('Enter'); await still(p); await later(p, 400); s = await see(p);
    ok('B failing file: the lower 再試一次 pressed with the keyboard leaves the focus in the list, also when it gets no longer', r0 === 1 && s.retry === 0 && s.heads.indexOf('2024=300 款') > 0 && /^A=|s-page/.test(s.focus), J([n0, r0, s.ids.length, s.heads, s.focus]));
    await p.done(); }
  { // and when it fails again
    const p = await open(LARGE, { bad: { 'fig-2024': 'cut' } }); await press(p, 's-page'); await p.locator('#sResults .sfoot [data-act="s-retry"]').focus(); await p.keyboard.press('Enter'); await still(p); await later(p, 400); const s = await see(p);
    ok('B failing file: … or when it fails once more: the focus is on the button that is there again', s.retry === 2 && /s-retry/.test(s.focus), J([s.retry, s.focus]));
    await p.done(); }

  { // while a lost year is asked for again the list stays as it is, and what is on the screen stays there when the year comes
    const p = await open(LARGE, { bad: { 'fig-2025': 'cut' } }); await press(p, 's-page'); const n0 = (await see(p)).ids.length, mid = () => p.evaluate(() => { const c = document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('.cell'); return c ? [c.dataset.id, Math.round(c.getBoundingClientRect().top)] : null; });
    await p.locator('#sResults .cell[data-id="bc0150"]').evaluate(e => e.scrollIntoView({ block: 'center' })); await later(p, 200); const m0 = await mid();
    hold('fig-2025'); await p.locator('#sResults .sfoot [data-act="s-retry"]').evaluate(e => e.click()); await later(p, 300); const n1 = (await see(p)).ids.length, m1 = await mid(), foot = (await see(p)).foot; free('fig-2025'); await still(p); await later(p, 200); const n2 = (await see(p)).ids.length, m2 = await mid();
    ok('B failing file: 再試一次 does not shorten the list while the year is on its way, nor when it fails again', n1 === n0 && n2 === n0 && J(m1) === J(m0) && J(m2) === J(m0) && /讀取更多/.test(foot), J([n0, n1, n2, m0, m1, m2, foot.slice(0, 60)]));
    delete bad['fig-2025']; await p.locator('#sResults .sfoot [data-act="s-retry"]').evaluate(e => e.click()); await still(p); await later(p, 300); const s = await see(p), m3 = await mid();
    ok('B failing file: … when it comes, it stands in its place, nothing at the end is lost and the figure in the middle of the screen has not moved', s.heads.indexOf('2025=300 款') > 0 && s.ids.length === n0 + 300 && !!m3 && m3[0] === m0[0] && Math.abs(m3[1] - m0[1]) <= 2, J([n0, s.ids.length, m0, m3]));
    await p.done(); }

  { // folding a group and opening it again: the heading that was pressed stays under the finger
    const p = await open(LARGE); await type(p, 'item'); await press(p, 's-page'); const at = () => p.evaluate(() => Math.round(Array.from(document.querySelectorAll('#sResults .sg')).find(e => /^2024/.test(e.textContent)).getBoundingClientRect().top));
    await p.evaluate(() => { const h = Array.from(document.querySelectorAll('#sResults .sg')).find(e => /^2024/.test(e.textContent)); window.scrollBy(0, h.getBoundingClientRect().top - 180); }); await later(p, 300); const y0 = await at(), hit = () => p.evaluate(() => Array.from(document.querySelectorAll('#sResults .sg button')).find(e => /^2024/.test(e.textContent)).click());
    await hit(); await later(p, 500); const y1 = await at(); await hit(); await later(p, 500); const y2 = await at(); ok('B groups: folding one and opening it again does not move the page away from its heading', Math.abs(y0 - 180) <= 1 && Math.abs(y1 - y0) <= 1 && Math.abs(y2 - y0) <= 1, J([y0, y1, y2]));
    await p.done(); }

  { // 再試一次 pressed again and again without a network does not make the list longer and longer afterwards
    const p = await open(MANY); manyFiles.slice(1).forEach(f => { bad[f] = 'cut'; }); await press(p, 's-page'); const lim = () => p.evaluate(() => sea.st.fig.limit), l0 = await lim(); await later(p, 500);
    for (let i = 0; i < 4; i++) { await p.locator('#sResults .sfoot [data-act="s-retry"]').evaluate(e => e.click()); await later(p, 100); await still(p); await later(p, 500); } const l1 = await lim(), n1 = (await see(p)).ids.length, asked = seen.filter(f => f === 'fig-2025').length; bad = {};      // half a second: presses inside a list that has just been drawn are not taken
   
    await p.locator('#sResults .sfoot [data-act="s-retry"]').evaluate(e => e.click()); await later(p, 100); await still(p); const s = await see(p); ok('B failing file: 再試一次 pressed four times in vain asks for no more than before when the network is back', l0 === 1000 && l1 === 1000 && n1 === 520 && asked >= 5 && s.ids.length === 542 && s.retry === 0, J([l0, l1, n1, asked, s.ids.length, s.retry]));
    await p.done(); }

  { // the network comes back by itself while the list is scrolled down: the year that was missing goes above, what is on the screen stays
    const p = await open(LARGE, { bad: { 'fig-2025': 'cut' } }); await press(p, 's-page'); const n0 = (await see(p)).ids.length, mid = () => p.evaluate(() => { const c = document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('.cell'); return c ? [c.dataset.id, Math.round(c.getBoundingClientRect().top)] : null; });
    await p.locator('#sResults .cell[data-id="bc0150"]').evaluate(e => e.scrollIntoView({ block: 'center' })); await later(p, 500); const m0 = await mid(); delete bad['fig-2025']; await p.evaluate(() => window.dispatchEvent(new Event('online'))); await later(p, 100); await still(p); await later(p, 300); const s = await see(p), m1 = await mid();
    ok('B failing file: when the network comes back by itself while the list is scrolled down, the missing year goes in above and the figure in the middle of the screen has not moved', s.ids.length === n0 + 300 && !!m1 && m1[0] === m0[0] && Math.abs(m1[1] - m0[1]) <= 2, J([n0, s.ids.length, m0, m1]));
    await p.done(); }

  { // nothing could be read at all: a new try asks for the files of the first list and no more
    const all = {}; manyFiles.forEach(f => { all[f] = 'cut'; }); const p = await open(MANY, { bad: all, raw: true }); await p.waitForFunction(() => document.querySelector('.smsg [data-act="s-retry"]') && !document.querySelector('.smsg [data-act="s-retry"]').hidden); await later(p, 500);
    bad = {}; seen = []; await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length > 0); await still(p); await later(p, 300); const s = await see(p);
    ok('B failing file: when nothing could be read, a new try reads what the first list needs and not the years after it', seen.join() === manyFiles[0] && s.ids.length === 500 && s.status === '', J([seen, s.ids.length, s.status]));
    await p.done(); }

  { // typed, sorted and switched before the first file has come: nothing breaks, and what was typed is used when it comes
    const p = await open(SMALL, { raw: true, hold: ['index'] }); await p.waitForTimeout(300); await p.fill('#sQ', 'fox'); await p.waitForTimeout(400); await p.press('#sQ', 'Enter'); await p.waitForTimeout(300); const e0 = await p.locator('#sStatus').textContent(); free('index'); await p.waitForFunction(() => document.querySelectorAll('#sResults .cell').length > 0); await still(p);
    const s = await see(p); ok('B text: typed while the catalogue is still on its way, it is used as soon as that is there', /讀取/.test(e0) && s.ids.slice().sort().join(' ') === 'ani001 gen002', J([e0, s.ids])); await p.done(); }

  { // an address never starts the camera, also when the page is opened with it
    const p = await open(SMALL, { hash: '#scan', raw: true, ctx: { permissions: ['camera'] }, before: async x => x.addInitScript(() => { window.__gum = 0; const m = navigator.mediaDevices, f = m.getUserMedia.bind(m); m.getUserMedia = c => { window.__gum++; return f(c); }; }) });
    await p.waitForSelector('#formFind'); await later(p, 700); const a = await p.evaluate(() => window.__gum); await p.reload(); await p.waitForSelector('#formFind'); await later(p, 700); const b = await p.evaluate(() => window.__gum);
    ok('B round button: opening the page with #scan, or loading it again, does not start the camera', a === 0 && b === 0, J([a, b]));
    await p.done(); }

  { // a page zoomed to 200 %: the part window
    const p = await open(SMALL, { ctx: { viewport: { width: 195, height: 422 } } }); await kind(p, 'part'); await cell(p, '3001').click(); await p.waitForSelector('#dlgPart[open]'); await later(p, 200);
    const w = await p.evaluate(() => { const d = document.querySelector('#dlgPart'), r = d.getBoundingClientRect(); return [d.scrollWidth - d.clientWidth, Array.from(d.querySelectorAll('.pic, h2, button, dl')).filter(e => { const x = e.getBoundingClientRect(); return x.width && (x.left < r.left - 1 || x.right > r.right + 1); }).length]; });
    ok('B part: at 195 px (a phone zoomed to 200 %) everything in the window is inside it', w[0] <= 0 && w[1] === 0, J(w));
    await p.done(); }

  /* ===== 22. the real files of data/browse ===== */
  { const get = async n => { const r = await fetch(URL0 + 'data/browse/' + n + '.json'); if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); };
    const IX = await get('index'), KINDS3 = ['fig', 'set', 'part'], NAME = { fig: '人偶', set: '套組', part: '零件' }, N = n => n.toLocaleString('en-US');
    // every row of every file, read here on its own (rows[kind] in the order of the files)
    const rows = { fig: [], set: [], part: [] }, odd = [], names = {};
    for (const k of KINDS3) for (const [f, n] of IX[k].files) {
      const d = await get(k + '-' + f), cols = Object.keys(d).filter(c => !/^(themes|cats|cols)$/.test(c)); if (!cols.every(c => Array.isArray(d[c]) && d[c].length === n)) odd.push(k + '-' + f + ' columns');
      for (let i = 0; i < d.id.length; i++) { const y = k === 'part' ? d.y0[i] : d.year[i], r = { id: d.id[i], key: d.id[i].toLowerCase(), name: d.name[i], year: y, at: rows[k].length, alt: k === 'set' ? d.alt[i].toLowerCase() : '' };
        if (k === 'part') Object.assign(r, { cat: d.cats[d.cat[i]] || '', nc: d.col[i].length, ns: d.ns[i], hues: d.col[i].map(c => d.cols[c][0]), pic: d.ci[i].length > 0 && d.ci[i][0] !== 0 }); else Object.assign(r, { theme: d.themes[d.theme[i]] || '', np: d.np[i], ns: k === 'fig' ? d.ns[i] : 0, nf: k === 'set' ? d.nf[i] : 0, pic: !!d.img[i] });
        if (fileOf(y) !== f) odd.push(k + '-' + f + ' holds ' + r.id + ' of ' + y); rows[k].push(r); } }
    const byYear = k => { const m = {}; rows[k].forEach(r => { if (r.year) m[r.year] = (m[r.year] || 0) + 1; }); return Object.keys(m).map(Number).sort((a, b) => a - b).map(y => [y, m[y]]); };
    ok('B real files: every list file can be read, its columns are as long as the index says, and it holds the years its name says', odd.length === 0, J(odd.slice(0, 5)));
    ok('B real files: rows, undated rows and rows per year are those of index.json, no number twice', KINDS3.every(k => rows[k].length === IX[k].n && rows[k].filter(r => !r.year).length === IX[k].none && J(byYear(k)) === J(IX[k].years) && new Set(rows[k].map(r => r.id)).size === IX[k].n), J(KINDS3.map(k => [k, rows[k].length, IX[k].n, rows[k].filter(r => !r.year).length, IX[k].none])));
    // natural order: runs of digits by value, everything else sign by sign
    const nat = (a, b) => { let i = 0, j = 0; while (i < a.length && j < b.length) { const x = /^\d+/.exec(a.slice(i, i + 30)), y = /^\d+/.exec(b.slice(j, j + 30)); if (x && y) { const d = Number(x[0]) - Number(y[0]); if (d) return d; i += x[0].length; j += y[0].length; } else { if (a[i] !== b[j]) return a[i] < b[j] ? -1 : 1; i++; j++; } } return (a.length - i) - (b.length - j); };
    const fold = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), txt = (a, b) => a === b ? 0 : !a ? 9 : !b ? -9 : a < b ? -1 : 1;
    KINDS3.forEach(k => rows[k].forEach(r => { r.fn = fold(r.name); }));
    const plain = rows;      // equal ones stay in the order of the files
    // text without a value (no theme) stays last in both directions
    const ref = (k, by, turned) => { const s = turned ? -1 : 1, T = f => (a, b) => { const c = txt(f(a), f(b)); return Math.abs(c) === 9 ? c : s * c; }, C = f => (a, b) => s * (f(b) - f(a));
      const cmp = { 名稱: T(r => r.fn), 編號: (a, b) => s * nat(a.key, b.key), 主題: (a, b) => T(r => fold(r.theme.split(' / ')[0]))(a, b) || txt(a.theme, b.theme), 分類: T(r => fold(r.cat)), 零件數: C(r => r.np), 人偶數: C(r => r.nf), 顏色數: C(r => r.nc), 出現套組數: C(r => r.ns) }[by];
      return plain[k].slice().sort((a, b) => cmp(a, b) || a.at - b.at); };
    const p = await open({}, { before: x => x.route('**/data/**', r => r.continue()) }), got = {}; p.on('response', r => { const m = /\/data\/browse\/(.*)\.json$/.exec(r.url()); if (m) got[m[1]] = r.status(); });
    const total = s => { const m = /共 ([\d,]+) 款/.exec(s.groups.length ? s.groups[0].n : ''); return m ? Number(m[1].replace(/,/g, '')) : s.empty ? 0 : -1; };
    let s = await see(p);
    ok('B real files: the site opens on the figures of the newest year with 前 500 筆，共 ' + N(IX.fig.n) + ' 款', s.groups[0].t === IX.fig.files[0][0] && s.groups[0].n === '前 500 筆，共 ' + N(IX.fig.n) + ' 款' && s.ids.length === 500, s.heads);
    for (const k of KINDS3) {
      if (k !== 'fig') await kind(p, k);
      s = await see(p); const first = rows[k].slice(0, 500).map(r => r.id);
      ok('B real files: the plain list of ' + NAME[k] + ' is in the order of the files, newest year first', J(s.ids) === J(k === 'part' ? first : first.map(i => i.toLowerCase())), J([s.ids.length, s.heads, s.ids.findIndex((x, i) => x.toLowerCase() !== first[i].toLowerCase())]));
      await press(p, 's-dir'); s = await see(p); const old = rows[k].filter(r => r.year), up = Array.from(new Set(old.map(r => r.year))).sort((a, b) => a - b), all = [].concat(...up.map(y => old.filter(r => r.year === y))).concat(rows[k].filter(r => !r.year)).slice(0, 500).map(r => r.key);
      ok('B real files: ' + NAME[k] + ', oldest first: every file is read and all ' + N(IX[k].n) + ' count', s.dir === '由舊到新' && total(s) === IX[k].n && s.status === '' && s.retry === 0 && J(s.ids.map(i => i.toLowerCase())) === J(all), J([total(s), s.status, s.heads.slice(0, 120)]));
      const read = IX[k].files.map(f => k + '-' + f[0]); ok('B real files: … all ' + read.length + ' files of ' + NAME[k] + ' came', read.every(f => got[f] === 200 || f === read[0]), J(read.filter(f => got[f] !== 200)));
      const wrong = [];
      for (const by of { fig: ['主題', '零件數', '名稱', '編號', '出現套組數'], set: ['主題', '零件數', '人偶數', '名稱', '編號'], part: ['分類', '顏色數', '出現套組數', '名稱', '編號'] }[k]) { await sortBy(p, by);
        for (const turned of [false, true]) { if (turned) await press(p, 's-dir'); s = await see(p); const want = ref(k, by, turned).slice(0, 500).map(r => r.key), have = s.ids.map(i => i.toLowerCase()), i = want.findIndex((x, n) => x !== have[n]); if (i >= 0 || total(s) !== IX[k].n) wrong.push([by + (turned ? ', turned' : ''), i, want.slice(i, i + 3), have.slice(i, i + 3), total(s)]); } }
      ok('B real files: ' + NAME[k] + ' in every other order, both directions: the first 500 are those worked out apart from the page', wrong.length === 0, J(wrong)); await sortBy(p, '年份'); }

    // a word typed is found when it is in the number or the name, or is a word of the item's theme (from four letters on the beginning of one);
    // words that are everywhere (the, of, series, a number) need another word of the same theme
    const tiny = w => /^(the|and|of|with|in|lego|series|friends|\d+|.)$/.test(w), toks = t => fold(t).split(/[^a-z0-9]+/).concat(fold(t).split(' '));
    const byName = (r, w) => w.every(x => fold(r.id + ' ' + r.alt + ' ' + r.name).indexOf(x) >= 0), whole = (r, w) => { const got = w.map(() => false); r.theme.split(' / ').forEach(t => { const f = fold(t).split(' ').filter(x => x !== 'lego'); for (let i = 0; f[0] && i + f.length <= w.length; i++) if (f.every((x, n) => x === w[i + n])) f.forEach((x, n) => { got[i + n] = true; }); }); return w.every((x, i) => got[i] || fold(r.id + ' ' + r.alt + ' ' + r.name).indexOf(x) >= 0); };
    const inTheme = (r, w) => { const T = toks(r.theme), hit = w.map(x => T.some(t => t === x || (x.length > 3 && t.indexOf(x) === 0))); return hit.some((h, i) => h && !tiny(w[i])) && w.every((x, i) => hit[i] || byName(r, [x])); };
    const low = [];
    for (const [k, q, least] of [['fig', 'star wars', 1500], ['fig', 'star wars vader', 30], ['fig', 'marvel', 700], ['fig', 'dc', 400], ['fig', 'simpsons', 31], ['fig', 'jurassic', 140], ['fig', 'potter', 600], ['fig', 'harry', 600], ['fig', 'marvel super heroes', 700], ['fig', 'lord of the rings', 40], ['fig', 'the simpsons', 31], ['fig', 'captain marvel', 40], ['fig', 'batman', 380], ['fig', 'super girl', 20], ['fig', 'gold ninja', 40], ['fig', 'ninja', 1100], ['fig', 'friends', 900], ['fig', 'man', 2700], ['fig', 'hospital', 60], ['fig', 'super man', 400], ['fig', 'space man', 60], ['fig', 'bat man', 100],
      ['set', 'harry potter', 271], ['set', 'police city', 200], ['set', 'marvel', 450], ['set', 'mario', 190], ['set', 'hobbit', 43], ['set', 'chima', 140], ['set', 'the office', 50], ['set', 'princess ariel', 20], ['set', 'dc', 300], ['set', 'friends', 800], ['set', 'star fighter', 150]]) { const w = q.split(' ');
      await kind(p, k); await type(p, q); s = await see(p); const near = rows[k].filter(r => whole(r, w)), want = rows[k].filter(r => whole(r, w) || inTheme(r, w));
      // more than fit on a screen, and most of them there because of the theme or because the letters are in the middle of a word: the ones with the word in their name stand in front
      // (the name of a top-level theme counts as being in that theme). A word of up to three letters has to be the whole word
      const word = (t, x) => new RegExp((/^[a-z]/.test(x) ? '(?<![a-z])' : /^\d/.test(x) ? '(?<!\\d)' : '') + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (x.length > 3 ? '' : /[a-z]$/.test(x) ? "('?s|es|rs?|ers?|m[ae]n|wom[ae]n|fighters?|ships?|suits?)?(?![a-z])" : '(?!\\d)')).test(t);
      const all = r => fold(r.id + ' ' + r.alt + ' ' + r.name), topHas = (r, i) => { const f = fold(r.theme.split(' / ')[0]).split(' '); for (let k = 0; f[0] && k + f.length <= w.length; k++) if (i >= k && i < k + f.length && f.every((x, n) => x === w[k + n])) return true; return false; };
      const glued = w.length > 1 && w.every(x => /^[a-z]+$/.test(x)) ? new RegExp("(?:^|[^a-z0-9'])" + w.join('').split('').join('[^a-z0-9]*')) : null; let front = want.length > 12 ? want.filter(r => w.every((x, i) => topHas(r, i) || word(all(r), x)) || (glued && glued.test(all(r)))) : []; if (want.length > 12 && !front.length && w.every(x => x.length > 3)) front = want.filter(r => w.every((x, i) => topHas(r, i) || all(r).indexOf(x) >= 0));
      if (front.length * 2 >= want.length) front = [];
      if (total(s) !== want.length || want.length < least || (front.length ? s.groups[0].t !== '名稱相符' || s.groups[0].ids.length !== Math.min(500, front.length) || !s.groups[0].ids.every(i => front.some(r => r.id === i)) || s.groups[0].n !== N(front.length) + ' 款，共 ' + N(want.length) + ' 款' : s.groups[0].t === '名稱相符' && s.groups[0].ids.some(i => fold(want.find(r => r.id === i).name) !== q))) low.push([k, q, s.heads.slice(0, 60), want.length, near.length, front.length]); }
    ok('B real files: a theme\'s name, or a word of it (marvel, dc, simpsons, potter), finds all of that theme and what is called that; when most are not called that, the ones that are stand first', low.length === 0, J(low));
    // each Chinese name on the page's list finds something in at least one of the three kinds, and so do the longer ways people write them
    const zh = await p.evaluate(() => S_ZH.map(z => z[0])), none = await p.evaluate(list => { const was = sea.q, o = []; list.forEach(z => { sea.q = sText(z); const hit = Object.keys(S_KIND).filter(k => sea.cat[k].files.every(f => f.state === 2) && sFind(sea.cat[k], sea.st[k]).total > 0); if (!hit.length) o.push(z); }); sea.q = was; return o; }, zh);
    ok('B real files: every Chinese name the page knows (' + zh.length + ') finds something', zh.length >= 150 && new Set(zh).size === zh.length && none.length === 0, J(none));
    const inside = []; for (const [z, k, x] of [['雷神', 'fig', /(^|[^a-z])thor('?s)?($|[^a-z])/], ['閃電俠', 'set', /(^|[^a-z])flash('?s|es|ers?)?($|[^a-z])/], ['女巫', 'set', /(^|[^a-z])witch('?s|es)?($|[^a-z])/], ['披風', 'set', /(^|[^a-z])cape('?s|rs?)?($|[^a-z])/]]) { await kind(p, k); await type(p, z); s = await see(p); const L = s.ids.map(i => rows[k].find(r => r.id === i)); if (!L.length || L.some(r => !x.test(fold(r.name)))) inside.push([z, L.length, L.filter(r => !x.test(fold(r.name))).slice(0, 3).map(r => r.name)]); }
    const joined = []; for (const [k, q, x, least] of [['set', 'spiderman', /spider[- ]?man/, 190], ['set', 'xwing', /x[- ]?wing/, 40], ['set', 'r2d2', /r2-?d2/, 15], ['fig', 'r2d2', /r2-?d2/, 15], ['fig', 'c3po', /c-?3po/, 12], ['part', 'ironman', /iron[- ]?man/, 100]]) { await kind(p, k); await type(p, q); s = await see(p); const want = rows[k].filter(r => x.test(fold(r.id + ' ' + r.alt + ' ' + r.name)) || x.test(fold(r.theme || ''))); if (want.length < least || want.some(r => s.ids.indexOf(r.id) < 0) || s.ids.length > want.length + 8) joined.push([k, q, s.ids.length, want.length, want.filter(r => s.ids.indexOf(r.id) < 0).slice(0, 3).map(r => r.name)]); }
    await kind(p, 'fig'); for (const q of ['lotr', 'wanda', 'ikea']) { await type(p, q); s = await see(p); if (s.ids.length) joined.push([q, s.ids.length]); }
    for (const [k, q, x] of [['fig', 'andor', /andor/], ['fig', 'hans', /hans/], ['fig', 'tano', /tano/], ['part', 'tiles', /tiles/], ['fig', 'bb8', /bb-?8/], ['set', 'bb8', /bb-?8/]]) { await kind(p, k); await type(p, q); s = await see(p); const L = s.ids.map(i => rows[k].find(r => r.id === i)); if (!L.length || L.length > 12 || L.some(r => !x.test(fold(r.id + ' ' + r.alt + ' ' + r.name)))) joined.push([k, q, L.length, L.filter(r => !x.test(fold(r.name))).slice(0, 3).map(r => r.name)]); }
    ok('B real files: names typed without their space or hyphen are found, also when one item is really spelled that way; a few right ones do not bring in others (andor is not "and Orange"); letters from the middle of words do not count (lotr is not pilot)', joined.length === 0, J(joined));
    ok('B real files: a Chinese name finds its English word, not that word inside another one (Denethor, Flashlight, Switch, Landscape)', inside.length === 0, J(inside));
    const pairs = []; await kind(p, 'fig'); for (const [a, b] of [['侏羅紀世界', 'jurassic world'], ['侏羅紀公園', 'jurassic world'], ['辛普森家庭', 'the simpsons'], ['漫威英雄', 'super heroes marvel'], ['漫威人偶', 'super heroes marvel'], ['迪士尼公主', 'disney princess'], ['星際大戰系列', 'star wars'], ['忍者龜', 'teenage mutant ninja turtles'], ['太空人偶', '太空'], ['薩爾達傳說', 'zelda']]) {
      await type(p, a); const x = await see(p); await type(p, b); const y = await see(p); if (total(x) < 1 || x.heads !== y.heads || J(x.ids) !== J(y.ids)) pairs.push([a, x.heads.slice(0, 50), y.heads.slice(0, 50)]); }
    ok('B real files: the longer Chinese names and 系列, 人偶 behind them find the same as the English name', pairs.length === 0, J(pairs));
    await type(p, ''); await kind(p, 'part');

    // filters on all 62,264 parts, against the same counted here
    const P = rows.part, part = [];
    const count = async (what, want) => { const x = await see(p); if (total(x) !== want) part.push([what, total(x), want]); return x; };
    const hue = n => IX.part.colors.find(c => c[1] === n)[0], has = (r, ws) => ws.every(w => w.test ? w.test(r.key + ' ' + r.fn) : (r.key + ' ' + r.fn).indexOf(w) >= 0), size = /(^|[^\d.\/])2 x 4(?![\d.\/])/;
    for (const q of ['brick', 'torso jacket', '973', 'print', 'e']) { await type(p, q); await count(q, P.filter(r => has(r, q.split(' '))).length); }
    // 2 x 4 is one size, not three words (those stand in 4,196 names, among them every 12 x 4 and 4 x 2)
    for (const q of ['brick 2 x 4', 'brick 2 × 4']) { await type(p, q); await count(q, P.filter(r => has(r, ['brick', size])).length); }
    await type(p, 'print'); await chip(p, '#sColors', 'White'); await count('print + White', P.filter(r => has(r, ['print']) && r.hues.indexOf(hue('White')) >= 0).length); await chip(p, '#sColors', 'Black'); await count('print + White or Black', P.filter(r => has(r, ['print']) && (r.hues.indexOf(hue('White')) >= 0 || r.hues.indexOf(hue('Black')) >= 0)).length);
    await years(p, 2015, 2022); await count('… 2015 to 2022', P.filter(r => has(r, ['print']) && r.year >= 2015 && r.year <= 2022 && (r.hues.indexOf(hue('White')) >= 0 || r.hues.indexOf(hue('Black')) >= 0)).length);
    for (const by of ['名稱', '編號', '分類', '顏色數', '出現套組數', '年份']) { await sortBy(p, by); await press(p, 's-dir'); await count('… by ' + by, P.filter(r => has(r, ['print']) && r.year >= 2015 && r.year <= 2022 && (r.hues.indexOf(hue('White')) >= 0 || r.hues.indexOf(hue('Black')) >= 0)).length); }
    await sortBy(p, '名稱'); await sortBy(p, '年份'); await p.click('#sColors .clr'); await still(p); await years(p, 1900, 2100); await type(p, ''); await count('nothing chosen', IX.part.n);
    for (const row of ['#sCats', '#sColors']) for (const c of (await see(p))[row === '#sCats' ? 'cats' : 'colors'].slice(0, 4)) { const n = c.replace(/=.*/, ''), list = row === '#sCats' ? IX.part.cats.find(x => x[0] === n)[1] : IX.part.colors.find(x => x[1] === n || (n === '不分顏色' && x[1] === '[No Color/Any Color]'))[3]; await chip(p, row, n); await count(n, list); await p.click(row + ' .clr'); await still(p); }
    ok('B real files: the whole parts list by text, colours, categories, years and every order: the counts are those worked out apart from the page', part.length === 0, J(part));

    // the known ones
    const item = async (k, q) => { await kind(p, k); await type(p, q); const x = await see(p), g = x.groups[0] || { t: '', ids: [] }; const l = g.ids.length ? await cell(p, g.ids[0]).getAttribute('aria-label') : ''; return [g.t, g.ids.join(), l]; };
    let a = await item('fig', 'st003'); ok('B real files: st003 is Will Byers of 2019', a[0] === '編號相符' && a[1] === 'st003' && /Will Byers/.test(a[2]) && /2019/.test(a[2]), J(a));
    await type(p, 'will byers'); s = await see(p); ok('B real files: … and is found by the name', s.ids.indexOf('st003') >= 0, J(s.ids.slice(0, 8)));
    a = await item('set', '75810'); ok('B real files: 75810 is 75810-1, The Upside Down, 2019', a[0] === '編號相符' && a[1] === '75810-1' && /The Upside Down/.test(a[2]) && /2019/.test(a[2]), J(a));
    a = await item('set', '8804-10'); ok('B real files: 8804-10 finds col04-10', a[0] === '編號相符' && a[1] === 'col04-10' && /Sailor/.test(a[2]), J(a));
    a = await item('part', '3001'); ok('B real files: part 3001 comes first, Brick 2 x 4, 1979–', a[0] === '編號相符' && a[1] === '3001' && /Brick 2 x 4/.test(a[2]) && /1979–/.test(a[2]), J(a));
    a = await item('part', '973C28H02PR4830'); ok('B real files: part 973c28h02pr4830 is found, typed in capitals', a[0] === '編號相符' && a[1] === '973c28h02pr4830' && /Torso/.test(a[2]), J(a));
    await cell(p, '973c28h02pr4830').click(); await p.waitForSelector('#dlgPart[open]'); a = await p.evaluate(() => [document.querySelector('#partTitle').textContent, document.querySelector('#dlgPart .pic img').src]); ok('B real files: its window has the picture of its number', /Torso/.test(a[0]) && a[1] === RB + 'parts/elements/6277193.jpg', J(a)); await p.keyboard.press('Escape'); await later(p, 100);
    // a name is found by typing it as it is written; most names are plain letters, these few are not
    const lost = []; for (const k of KINDS3) { const list = rows[k].filter(r => /[^\u0000-\u007f]/.test(r.name) && r.name.length <= 60), odder = list.filter(r => r.name.normalize('NFKC') !== r.name).concat(list.filter(r => r.name.normalize('NFKC') === r.name).slice(0, 4)); if (odder.length) await kind(p, k); for (const r of odder) { await type(p, r.name); s = await see(p); if (!s.ids.some(i => i.toLowerCase() === r.key)) lost.push([k, r.id, r.name]); } }
    ok('B real files: an item with special signs in its name is found by typing that very name', lost.length === 0, J(lost));
    // themes: every chip of the figures and of the sets lists as many as its number says
    const chips = []; for (const k of ['fig', 'set']) { await kind(p, k); await type(p, ''); for (const c of (await see(p)).themes) { const n = c.replace(/=.*/, ''), want = IX[k].themes.filter(t => t[0] === n || t[0].indexOf(n + ' / ') === 0).reduce((x, t) => x + t[1], 0); await chip(p, '#sThemes', n); s = await see(p); if (total(s) !== want) chips.push([k, n, total(s), want]); await p.click('#sThemes .clr'); await still(p); } }
    ok('B real files: each of the ten theme chips lists as many figures (sets) as the index counts for it', chips.length === 0, J(chips));
    await kind(p, 'fig'); await years(p, 2019, 2019); s = await see(p); const y19 = IX.fig.years.find(y => y[0] === 2019)[1]; ok('B real files: the figures of 2019 are as many as the index says', total(s) === y19 && s.groups.length === 1, J([s.heads, y19]));
    await type(p, 'st003'); await cell(p, 'st003').click(); await card(p); ok('B real files: the cell opens the card of the same figure, its parts total is that of the list', await p.locator('#results .match h2').textContent() === 'Will Byers' && await p.locator('#partsHead').textContent() === '零件清單（已有 0／' + rows.fig.find(r => r.id === 'st003').np + '）' && await tail(p) === '回到搜尋', await p.locator('#partsHead').textContent());
    ok('B real files: no list file was asked for twice in all this', p.net.filter(u => /\/data\/browse\//.test(u)).length === new Set(p.net.filter(u => /\/data\/browse\//.test(u))).size && p.net.filter(u => /\/data\/browse\//.test(u)).length === 1 + KINDS3.reduce((n, k) => n + IX[k].files.length, 0), String(p.net.filter(u => /\/data\/browse\//.test(u)).length));
    await p.done();
    // the order inside the files: newest year first, then the number; sets and parts without a picture after the others of their year
    const runs = t => t.match(/\d+|\D+/g), order = (a, b) => { const x = runs(a), y = runs(b); for (let i = 0; i < Math.min(x.length, y.length); i++) { const p = /^\d/.test(x[i]), q = /^\d/.test(y[i]), d = p && q ? Number(x[i]) - Number(y[i]) : p !== q ? (p ? -1 : 1) : x[i] < y[i] ? -1 : x[i] > y[i] ? 1 : 0; if (d) return d; } return x.length - y.length; };      // run by run, as the build script compares (duck75-1 before duck-1)
    const jump = (k, bare) => rows[k].filter((r, i) => { const b = rows[k][i - 1]; if (!b) return false; return (b.year || 0) !== (r.year || 0) ? (b.year || 0) < (r.year || 0) : bare && b.pic !== r.pic ? !b.pic : order(b.key, r.key) > 0; }).map(r => r.id);
    ok('B real files: figures stand by year, newest first, and by number inside a year', jump('fig', false).length === 0, J(jump('fig', false).slice(0, 5)));
    const js = jump('set', true), jp = jump('part', true); ok('B sets and parts too, with those that have no picture at the end of their year', js.length === 0 && jp.length === 0, J([js.length, js.slice(0, 5), jp.length, jp.slice(0, 5)])); }
  }
