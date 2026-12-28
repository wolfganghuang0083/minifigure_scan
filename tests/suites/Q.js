  /* ---------- Q. number look-up: the box, #find=… addresses, the typed result card, moving between look-ups, the parked scan ---------- */
  {
  reset();
  // ----- a small catalogue: 6 figure numbers in 3 files, 4 sets in 3 files (the Sailor bag is filed under two numbers)
  const RB = 'https://cdn.rebrickable.com/media/', BLCAT = 'https://www.bricklink.com/v2/catalog/catalogitem.page?';
  const willParts = [], partNames = {};
  for (let i = 0; i < 12; i++) { willParts.push(['q' + (3000 + i), i % 2 ? '4' : '78', i === 1 ? 2 : 1, i < 3 ? 'parts/elements/90' + i + '.jpg' : '']); partNames['q' + (3000 + i)] = 'Part ' + i; }
  const manySets = []; for (let i = 0; i < 19; i++) manySets.push([(76000 + i) + '-1', 'Filler ' + i, 2020, 1]);
  manySets.push(['75999-1', 'Empty Box', 2021, 1]);      // the 20th: only reachable after 再列出
  const figSt = { colors: { '4': 'Red', '78': 'Light Nougat' }, parts: partNames, figs: {
    st003: { rb: 'fig-006407', name: 'Will Byers', img: 'sets/fig-006407/60531.jpg', year: 2019, theme: 'Stranger Things', nsets: 3, parts: willParts,
      sets: [['75810-1', 'The Upside Down', 2019, 1], ['col999-1', 'Mystery Bag', 2020, 2], ['5005999-1', 'Stranger Things Book', 2020, 1, 0]] },
    st004: { rb: 'fig-006406', name: 'Mike Wheeler', year: 2019, theme: 'Stranger Things', nsets: 1, parts: [['q3000', '4', 1, ''], ['q3001', '78', 1, '']], sets: [['75810-1', 'The Upside Down', 2019, 1]] },
    st007: { rb: 'fig-006400', name: 'Chief Jim Hopper', img: 'sets/fig-006400/60522.jpg', year: 2019, theme: 'Stranger Things', nsets: 1, parts: [['q3002', '4', 1, '']], sets: [['75810-1', 'The Upside Down', 2019, 1]] } } };
  const figSw = { colors: { '1': 'White' }, parts: { q4000: 'Helmet' }, figs: {
    sw0585: { rb: 'fig-001111', name: 'Clone Trooper, 501st Legion', img: 'sets/fig-001111/1.jpg', year: 2014, theme: 'Star Wars', nsets: 1, parts: [['q4000', '1', 1, '']], sets: [['75999-1', 'Empty Box', 2021, 1]] },
    sw0586: { rb: 'fig-001112', name: 'Clone Commander', year: 2014, theme: 'Star Wars', nsets: 20, parts: [['q4000', '1', 1, '']], sets: manySets } } };
  const figNum = { colors: {}, parts: {}, figs: { '99001': { rb: 'fig-009001', name: 'Promo Figure', year: 2001, theme: 'Promotional', nsets: 0, parts: [], sets: [] } } };
  const upside = { name: 'The Upside Down', img: 'sets/75810-1/15524.jpg', np: 2287, theme: 'Stranger Things', year: 2019, figs: [
    ['st007', 'Chief Jim Hopper', 1, 'sets/fig-006400/60522.jpg'], ['', 'Mystery Figure', 1, ''], ['st008', 'Demogorgon', 1, 'sets/fig-006401/106033.jpg'], ['st003', 'Will Byers', 2, 'sets/fig-006407/60531.jpg'],
    ['st001', 'Eleven', 1, ''], ['st002', 'Joyce Byers', 1, ''], ['st005', 'Dustin Henderson', 1, ''], ['st006', 'Lucas Sinclair', 1, ''], ['st004', 'Mike Wheeler', 1, '']] };
  const sailor = { bl: 'col04-10', rb: '8804-10', name: 'Sailor', img: 'sets/8804-10/13891.jpg', np: 6, theme: 'Collectible Minifigures', year: 2011, figs: [['col058', 'Sailor', 1, 'sets/fig-000915/65662.jpg']] };
  const useCat = () => { cat.mode = 'on'; cat.delay = 0; cat.metaDelay = 0; cat.hits = []; cat.meta = { figs: 6, files: 3, sets: 4, set_files: 3, source: 'Rebrickable', updated: '2026-12-26' };
    cat.files = { 'fig/st-0.json': figSt, 'fig/sw-2.json': figSw, 'fig/_-0.json': figNum,
      'set/n-303.json': { sets: { '75810-1': upside, '75999-1': { name: 'Empty Box', np: 12, theme: 'Other', year: 2021, figs: [] } } },
      'set/a-col.json': { sets: { 'col04-10': sailor, 'col999-1': { name: 'Mystery Bag', img: 'sets/col999-1/1.jpg', np: 7, theme: 'Collectible Minifigures', year: 2020, figs: [['st003', 'Will Byers', 1, '']] } } },
      'set/n-35.json': { sets: { '8804-10': sailor } } }; };
  const files = () => cat.hits.filter(h => h !== 'meta.json' && h.indexOf('IMG ') !== 0);
  // ----- BigGo answers for two of the numbers
  let twSeq = 0;
  const twRow = (title, price) => { twSeq++; return { nindex: 'tw_bid_shopee', oid: 'q' + twSeq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false, title: title,
    affurl: '/r/?i=tw_bid_shopee&id=' + twSeq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + twSeq + '&rs=1.abc', image: 'https://img2.biggo.com/190x,abc/https://cf.shopee.tw/file/' + twSeq,
    currency: 'TWD', price: price, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + twSeq, username: 'seller' + twSeq } }; };
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const prices = u => { const q = qOf(u), list = q === 'LEGO st003' ? [twRow('LEGO 樂高 st003 Will Byers 全新', 300), twRow('LEGO st003 威爾 二手', 340)] : q === 'LEGO 75810' ? [twRow('LEGO 樂高 75810 怪奇物語 顛倒世界 全新', 21500)] : [];
    return { result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list }; };
  const asked = () => tw.hits.map(h => qOf(h.url));
  // ----- helpers
  const snap = p => p.evaluate(() => {
    const $ = s => document.querySelector(s), t = s => { const e = $(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, vis = s => { const e = $(s); return !!e && e.getClientRects().length > 0; };
    const a = document.activeElement;
    return { hash: location.hash, title: document.title, vt: t('#viewTitle'), box: $('#findQ').value, head: t('#resHead'), name: t('#results .match h2'), id: t('#results .match .tag.id'),
      tags: Array.from(document.querySelectorAll('#results .match .meta .tag')).map(e => e.textContent).join('|'), typed: !!$('#results article.match.typed'), finding: $('#view-scan').classList.contains('finding'),
      stage: vis('#stage'), state: $('#stage').dataset.state, live: vis('#liveBar'), modes: vis('.modes'), form: vis('#formFind'), scanView: vis('#view-scan'),
      cur: Array.from(document.querySelectorAll('.tabbar a[aria-current]')).map(e => e.dataset.tab + '=' + e.getAttribute('aria-current')).join(),
      tail: Array.from(document.querySelectorAll('#results .actions > *')).map(e => e.textContent.trim() + (e.getAttribute('href') ? '→' + e.getAttribute('href') : '')).join('|'),
      y: Math.round(window.scrollY), len: history.length, focus: a ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + ']' : '') : 'none',
      shot: ($('#shotImg').getAttribute('src') || '').slice(0, 15), over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  // the look-up page: the browser title carries the number that was looked up (num; when it is not given, the number the box shows; '' for an empty look-up), the visible
  // heading stays 查編號, the 掃描 tab still current, the camera block out of the way, the box still there
  const TT = '｜積木人偶掃描器';
  const findTitle = num => '查編號' + (num ? ' ' + num : '') + TT;
  const chrome = (s, num) => s.title === findTitle(num === undefined ? s.box : num) && s.vt === '查編號' && s.cur === 'scan=page' && s.finding && s.scanView && !s.stage && !s.live && !s.modes && s.form;
  const scanChrome = s => s.title === '掃描' + TT && s.vt === '掃描' && s.cur === 'scan=page' && !s.finding && s.scanView && s.stage && s.modes && s.form;
  const card = p => p.evaluate(() => {
    const m = document.querySelector('#results article.match'); if (!m) return null;
    const q = s => m.querySelector(s), qa = s => Array.from(m.querySelectorAll(s)), tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : null;
    const th = q(':scope > .thumb'), im = th && th.querySelector('img'), bl = q(':scope > .row > a.btn'), cp = q('.detail [data-act="copy"]'), twa = q('.twrow a');
    return { img: im ? im.getAttribute('src') : null, ref: im ? im.getAttribute('referrerpolicy') : null, ph: !!th && th.classList.contains('ph') && !!th.querySelector('svg'), conf: qa('.conf, .meter').length,
      bl: bl ? { h: bl.getAttribute('href'), t: tx(bl), tg: bl.target, rel: bl.rel } : null, add: tx(q(':scope > .row [data-act="add"]')),
      dt: qa('.detail .dkv dt').map(tx).join('|'), dd: qa('.detail .dkv dd').map(tx), copy: cp ? cp.dataset.v : null, partsHead: tx(q('.detail #partsHead')), nParts: qa('.detail .plist li').length,
      setsHead: tx(q('.detail #setsHead')), sets: qa('.detail .slist a').map(a => ({ h: a.getAttribute('href'), t: tx(a), tg: a.target, rel: a.rel, cls: a.className, li: tx(a.closest('li')) })),
      figsHead: tx(q('.detail #figsHead')), figs: qa('.detail .flist .fr').map(a => ({ tag: a.tagName, h: a.getAttribute('href'), t: tx(a) })), dmsg: tx(q('.detail .dmsg')), help: qa('.detail .help').map(tx).join(' / '),
      market: qa('.market a').map(a => a.getAttribute('href')), tw: tx(q('.twrow')), twLink: twa ? twa.getAttribute('href') : null,
      src: qa('.detail > .help a').map(a => a.getAttribute('href')).join(), thumb: th ? [Math.round(th.getBoundingClientRect().width), Math.round(th.getBoundingClientRect().height)].join('x') : null,
      beside: !!th && !!q('h2') && q('h2').getBoundingClientRect().left >= th.getBoundingClientRect().right && q('h2').getBoundingClientRect().top < th.getBoundingClientRect().bottom, old: !!document.querySelector('#dlgInfo') || !!document.querySelector('[data-act="info"]') };
  });
  // every draw makes a new heading: mark the one on screen, act, then wait for an unmarked one that is not the "looking up" line
  const mark = p => p.evaluate(() => { const h = document.querySelector('#resHead'); if (h) h.setAttribute('data-old', '1'); });
  const fresh = p => p.waitForFunction(() => { const h = document.querySelector('#resHead'); return !!h && !h.hasAttribute('data-old') && !/^查詢「/.test(h.textContent); }, null, { timeout: 20000 });
  const go = async (p, fn) => { await mark(p); await fn(); await fresh(p); };
  const find = async (p, text, how) => { await p.fill('#findQ', text); await go(p, () => how === 'button' ? p.click('#formFind [type="submit"]') : p.press('#findQ', 'Enter')); };
  const settleTw = p => p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 20000 });
  const said = async p => { await p.waitForFunction(() => document.querySelector('#sr').textContent !== '', null, { timeout: 5000 }).catch(() => {}); return p.locator('#sr').textContent(); };
  const idlePage = p => p.waitForFunction(() => !document.querySelector('#resHead') && !/^#find=/.test(location.hash), null, { timeout: 20000 });
  const scrolled = async (p, want) => { await p.waitForFunction(w => Math.abs(window.scrollY - w) <= 3, want, { timeout: 4000 }).catch(() => {}); return p.evaluate(() => Math.round(window.scrollY)); };
  const stored = (p, k) => p.evaluate(key => localStorage.getItem(key), k);
  const metaRead = async p => { const t0 = Date.now(); while (cat.hits.indexOf('meta.json') < 0 && Date.now() - t0 < 8000) await p.waitForTimeout(30); await p.waitForTimeout(150); };      // the page has its meta.json
  const hitOf = async (p, name) => { const t0 = Date.now(); while (cat.hits.indexOf(name) < 0 && Date.now() - t0 < 8000) await p.waitForTimeout(30); };
  const parkedGone = p => p.evaluate(() => { try { return parked === null; } catch (e) { return 'the page has no variable "parked" any more: ' + e.message; } });
  const J = JSON.stringify;

  /* ===== 1. the box ===== */
  useCat(); tw.body = prices;
  const x = await mk({ hasTouch: true, permissions: ['camera', 'clipboard-read', 'clipboard-write'] }); const p = await x.newPage(); watch(p);
  const net = []; p.on('request', r => { if (!/^(data|blob):/.test(r.url())) net.push(r.url()); });
  await openScan(p); await p.waitForSelector('#formFind'); await metaRead(p);
  const formA = await p.evaluate(() => { const f = document.querySelector('#formFind'), i = f.querySelector('#findQ'), b = f.querySelector('[type="submit"]');
    return { hi: Math.round(i.getBoundingClientRect().height), hb: Math.round(b.getBoundingClientRect().height), above: f.getBoundingClientRect().bottom <= document.querySelector('#stage').getBoundingClientRect().top }; });
  ok('Q form: a search landmark holding a named search box and a 查詢 button', await p.getByRole('search').count() === 1 && await p.getByRole('search').getByRole('searchbox', { name: '用編號查詢人偶或套組' }).count() === 1 &&
    await p.getByRole('search').getByRole('button', { name: '查詢', exact: true }).count() === 1);
  ok('Q form: sits above the camera block, both controls are 44 px tall', formA.above && formA.hi >= 44 && formA.hb >= 44, J(formA));
  const hint = await p.locator('#findQ').getAttribute('placeholder');
  ok('Q form: the box hints with two example numbers only (例如 st003、75810)', hint === '例如 st003、75810', hint);
  const s0 = await snap(p), len0 = s0.len;
  ok('Q form: visible on the idle scan page, nothing looked up yet', scanChrome(s0) && s0.box === '' && s0.head === null && s0.hash === '#scan', J(s0));
  await p.click('#formFind [type="submit"]'); await p.waitForTimeout(200);
  let s = await snap(p);
  ok('Q form: an empty submit does nothing and leaves the cursor in the box', s.focus === 'INPUT#findQ' && s.hash === '#scan' && s.head === null && s.len === len0 && scanChrome(s) && files().length === 0, J([s.focus, s.hash, s.head, s.len, files()]));
  await p.fill('#findQ', '  \u3000 '); await p.press('#findQ', 'Enter'); await p.waitForTimeout(200);
  s = await snap(p);
  ok('Q form: a submit of blanks only (also full-width ones) does nothing and leaves the cursor in the box', s.focus === 'INPUT#findQ' && s.hash === '#scan' && s.head === null && s.len === len0 && scanChrome(s) && files().length === 0, J([s.focus, s.hash, s.head, s.len, files()]));

  // --- Enter
  net.length = 0; tw.hits = []; cat.hits = [];
  await find(p, 'st003'); const srFound = await said(p);
  s = await snap(p);
  ok('Q form: Enter looks the number up', s.hash === '#find=st003' && s.head === '編號查詢的結果' && s.name === 'Will Byers' && s.id === 'st003' && s.len === len0 + 1, J([s.hash, s.head, s.name, s.id, s.len - len0]));
  ok('Q page: heading 查編號, 掃描 tab still current, camera block, shutter bar and type chips hidden, the box shows the number', chrome(s, 'st003') && s.box === 'st003', J(s));
  ok('Q page: the browser title carries the number (查編號 st003｜積木人偶掃描器) while the visible heading stays 查編號', s.title === '查編號 st003｜積木人偶掃描器' && s.vt === '查編號', J([s.title, s.vt]));
  ok('Q screen reader: a found number is announced with its name', srFound === '查到 st003：Will Byers', srFound);
  ok('Q focus: after Enter the result heading has focus', s.focus === 'H2#resHead', s.focus);
  ok('Q look-up order: a letters+digits number reads the figure file only', J(files()) === J(['fig/st-0.json']), J(files()));
  await settleTw(p); await p.waitForTimeout(300);
  let c = await card(p);
  // --- privacy of a look-up that finds something
  const allowed = [URL0 + 'data/', RB, 'https://api.biggo.com/api/v1/spa/search/'];
  ok('Q privacy (found): only this site\'s data files, catalogue pictures and BigGo are contacted', net.length > 0 && net.every(u => allowed.some(a => u.indexOf(a) === 0)) && net.indexOf(URL0 + 'data/fig/st-0.json') >= 0 &&
    net.indexOf(RB + 'sets/fig-006407/60531.jpg') >= 0 && net.filter(u => u.indexOf('https://api.biggo.com/') === 0).length === 1, J(net.filter(u => !allowed.some(a => u.indexOf(a) === 0)).concat(net.length)));
  ok('Q BigGo: a found figure is asked once, as "LEGO <number>", by a plain GET without referrer or cookies', tw.hits.length === 1 && tw.hits[0].url === 'https://api.biggo.com/api/v1/spa/search/LEGO%20st003/product?m=cp' && tw.hits[0].method === 'GET' &&
    !('referer' in tw.hits[0].headers) && !('cookie' in tw.hits[0].headers), J(tw.hits.map(h => [h.url, h.method, h.headers.referer])));
  ok('Q BigGo: the asking prices show on the typed card', c.tw === 'NT$300～340台灣賣場開價・2 筆在賣，筆數少僅供參考看開價', c.tw);

  /* ===== 2. the typed result card: a figure ===== */
  ok('Q card (figure): heading 編號查詢的結果 over article.match.typed, no similarity meter', s.typed && s.head === '編號查詢的結果' && c.conf === 0, J([s.typed, s.head, c.conf]));
  ok('Q card (figure): picture comes from the catalogue, loaded without a referrer', c.img === RB + 'sets/fig-006407/60531.jpg' && c.ref === 'no-referrer' && !c.ph, J([c.img, c.ref, c.ph]));
  ok('Q card (figure): the picture is the normal 96 px thumbnail beside the name, not a 200 px picture across the card', c.thumb === '96x96' && c.beside, J([c.thumb, c.beside]));
  ok('Q card (figure): tags are number, 人偶 and the theme', s.tags === 'st003|人偶|Stranger Things', s.tags);
  ok('Q card (figure): the BrickLink link is the minifigure page (M=), in a new tab without referrer', !!c.bl && c.bl.h === BLCAT + 'M=st003' && c.bl.tg === '_blank' && /noopener/.test(c.bl.rel) && /noreferrer/.test(c.bl.rel), J(c.bl));
  ok('Q card (figure): year, theme, sets and number are on the card, with a copy button for the number', c.dt === '年份|主題|套組|編號' && c.dd[0] === '2019' && c.dd[1] === 'Stranger Things' && c.dd[2] === '3 個' && c.dd[3].indexOf('st003') === 0 && c.copy === 'st003', J([c.dt, c.dd, c.copy]));
  ok('Q card (figure): the parts list is on the card (12 rows, 13 pieces needed), no window to open', c.partsHead === '零件清單（已有 0／13）' && c.nParts === 12 && !c.old && c.dmsg === null, J([c.partsHead, c.nParts, c.old, c.dmsg]));
  ok('Q card (figure): sets in the list are in-page look-ups; one the set files do not hold goes to Rebrickable in a new tab', c.setsHead === '出現在這些套組（3）' && c.sets.length === 3 && c.sets[0].h === '#find=75810-1' && c.sets[0].tg === '' && c.sets[1].h === '#find=col999-1' &&
    c.sets[2].h === 'https://rebrickable.com/sets/5005999-1/' && c.sets[2].tg === '_blank' && /noopener/.test(c.sets[2].rel) && /noreferrer/.test(c.sets[2].rel), J(c.sets));
  ok('Q card (figure): the set row that leaves the app is one link over the whole row and says it opens Rebrickable in a new tab', c.sets[2].cls === 'sx' && c.sets[2].t === c.sets[2].li &&
    c.sets[2].t === '5005999-1 ↗ Stranger Things Book（2020）（在新分頁開啟 Rebrickable）' && c.sets[0].cls === 'sl' && c.sets[0].t === c.sets[0].li, J([c.sets[2], c.sets[0]]));
  ok('Q card (figure): the source note links to the figure\'s Rebrickable page', c.src === 'https://rebrickable.com/minifigs/fig-006407/', c.src);
  ok('Q card (figure): price links use the number', c.market.length === 6 && c.market[5] === 'https://www.brickeconomy.com/search?query=st003' && c.market[0] === 'https://biggo.com.tw/s/LEGO%20st003/' && c.market[4] === BLCAT + 'M=st003#T=P', J(c.market));
  ok('Q card: the only button under the card is 回到掃描, a link to #scan', s.tail === '回到掃描→#scan', s.tail);
  ok('Q card: no sideways overflow at 390 px', s.over <= 0, String(s.over));
  await p.click('#results .detail [data-act="copy"]'); await p.waitForFunction(() => /複製/.test(document.querySelector('#toastMsg').textContent));
  ok('Q card (figure): the copy button puts the number on the clipboard', await p.evaluate(() => navigator.clipboard.readText()) === 'st003' && (await p.locator('#toastMsg').textContent()) === '已複製 st003', await p.locator('#toastMsg').textContent());
  await p.click('#results .match [data-act="add"]'); await p.waitForFunction(() => /已有 1/.test(document.querySelector('#results .match [data-act="add"]').textContent));
  let col = JSON.parse(await stored(p, 'mfs.collection') || '[]');
  ok('Q card (figure): 加入收藏 stores number, name, type, theme and picture', col.length === 1 && col[0].id === 'st003' && col[0].name === 'Will Byers' && col[0].type === 'fig' && col[0].category === 'Stranger Things' && col[0].qty === 1 &&
    col[0].img === RB + 'sets/fig-006407/60531.jpg' && /已加入收藏：Will Byers/.test(await p.locator('#toastMsg').textContent()), J(col));
  s = await snap(p);
  ok('Q card: adding to the collection keeps the look-up on screen', s.hash === '#find=st003' && chrome(s) && s.name === 'Will Byers', J([s.hash, s.name]));
  // an empty submit while a look-up is on screen
  await p.fill('#findQ', ''); await p.click('#formFind [type="submit"]'); await p.waitForTimeout(200);
  s = await snap(p);
  ok('Q form: an empty submit while a look-up is shown changes nothing', s.focus === 'INPUT#findQ' && s.hash === '#find=st003' && s.name === 'Will Byers' && s.len === len0 + 1 && chrome(s, 'st003') && s.box === '', J([s.focus, s.hash, s.name, s.len - len0, s.title, s.box]));

  /* ===== 3. the button, and a set ===== */
  cat.hits = [];
  await find(p, '75810', 'button'); await settleTw(p);
  s = await snap(p); c = await card(p);
  ok('Q form: the 查詢 button looks the number up; "75810" finds 75810-1', s.hash === '#find=75810-1' && s.box === '75810-1' && s.id === '75810-1' && s.name === 'The Upside Down' && s.len === len0 + 2 && chrome(s), J([s.hash, s.box, s.id, s.name, s.len - len0]));
  ok('Q focus: after the 查詢 button the result heading has focus too (the button keeps none)', s.focus === 'H2#resHead', s.focus);
  ok('Q page: the browser title follows the number that was found (查編號 75810-1｜積木人偶掃描器)', s.title === '查編號 75810-1｜積木人偶掃描器' && s.vt === '查編號', J([s.title, s.vt]));
  ok('Q look-up order: a digits-only number reads the set file only', J(files()) === J(['set/n-303.json']), J(files()));
  ok('Q card (set): typed card with the set picture, tags number, 套組 and theme, no meter', s.typed && s.head === '編號查詢的結果' && c.img === RB + 'sets/75810-1/15524.jpg' && s.tags === '75810-1|套組|Stranger Things' && c.conf === 0, J([s.typed, c.img, s.tags, c.conf]));
  ok('Q card (set): the picture is the normal 96 px thumbnail too', c.thumb === '96x96' && c.beside, J([c.thumb, c.beside]));
  ok('Q card (set): a set numbered the same everywhere has no "Rebrickable 編號" row; the source note links to its Rebrickable page', c.dt.indexOf('Rebrickable') < 0 && c.src === 'https://rebrickable.com/sets/75810-1/', J([c.dt, c.src]));
  ok('Q card (set): the BrickLink link is the set page (S=)', !!c.bl && c.bl.h === BLCAT + 'S=75810-1' && c.bl.tg === '_blank' && /noopener/.test(c.bl.rel) && /noreferrer/.test(c.bl.rel), J(c.bl));
  ok('Q card (set): year, theme, piece count, figure count and number are on the card', c.dt === '年份|主題|零件數|人偶|編號' && c.dd[0] === '2019' && c.dd[2] === '2,287' && c.dd[3] === '9 款' && c.copy === '75810-1', J([c.dt, c.dd, c.copy]));
  ok('Q card (set): the figures inside are listed on the card; those with a number are in-page look-ups, one without is plain text', c.figsHead === '裡面的人偶（9 款）' && c.figs.length === 9 && c.figs[0].tag === 'A' && c.figs[0].h === '#find=st007' &&
    c.figs[1].tag === 'DIV' && /Mystery Figure/.test(c.figs[1].t) && /沒有 BrickLink 編號/.test(c.figs[1].t) && c.figs[3].h === '#find=st003' && /2 個/.test(c.figs[3].t) && c.figs[8].h === '#find=st004' && c.nParts === 0, J(c.figs));
  ok('Q BigGo: a found set is asked once with the number without its -1, and the price shows', J(asked()) === J(['LEGO st003', 'LEGO 75810']) && c.tw === 'NT$21,500台灣賣場開價・只找到 1 筆在賣，不能當行情看開價' && c.market[0] === 'https://biggo.com.tw/s/LEGO%2075810/', J(asked()) + ' ' + c.tw);
  await p.click('#results .match [data-act="add"]'); await p.waitForFunction(() => /已有 1/.test(document.querySelector('#results .match [data-act="add"]').textContent));
  col = JSON.parse(await stored(p, 'mfs.collection') || '[]');
  ok('Q card (set): 加入收藏 stores the set with its full number and type', col.length === 2 && col[0].id === '75810-1' && col[0].name === 'The Upside Down' && col[0].type === 'set' && col[1].id === 'st003', J(col.map(r => [r.id, r.name, r.type])));

  /* ===== 4. other ways of writing a number ===== */
  const tries = [
    ['ＳＴ００４', 'st004', '人偶', 'full-width letters and digits'],
    ['sw 585', 'sw0585', '人偶', 'a space inside, three digits for four'],
    ['  ST003 ', 'st003', '人偶', 'capitals and spaces around'],
    ['sw585', 'sw0585', '人偶', 'three digits for four'],
    ['st3', 'st003', '人偶', 'no leading zeros'],
    ['75810-1', '75810-1', '套組', 'a set with its -1'],
    ['99001', '99001', '人偶', 'digits only, no such set: the figure with that number'],
    ['col999', 'col999-1', '套組', 'letters+digits, no such figure: the set with that number'],
    ['8804-10', 'col04-10', '套組', 'a set BrickLink numbers differently'],
    ['SW0585', 'sw0585', '人偶', 'capitals']];
  const seen = {};
  for (const t of tries) {
    cat.hits = [];
    await find(p, t[0]);
    await p.waitForFunction(() => !document.querySelector('#results .detail .dmsg'), null, { timeout: 3000 }).catch(() => {});      // details that are still being read get three seconds
    s = await snap(p); seen[t[0]] = { s: s, files: files(), c: await card(p) };
    ok('Q variants: "' + t[0] + '" (' + t[3] + ') finds ' + t[1] + '; address and box show that number', s.hash === '#find=' + t[1] && s.box === t[1] && s.id === t[1] && s.tags.split('|')[1] === t[2] && chrome(s), J([s.hash, s.box, s.id, s.tags, s.head]));
  }
  ok('Q variants: every look-up added exactly one history entry, also those whose address was rewritten', s.len === len0 + 2 + tries.length, (s.len - len0) + ' for ' + (2 + tries.length));
  ok('Q look-up order: digits only tries the set file first, then the figure file', J(seen['99001'].files) === J(['set/n-396.json', 'fig/_-0.json']), J(seen['99001'].files));
  ok('Q look-up order: letters+digits tries the figure file first, then the set file', J(seen['col999'].files) === J(['fig/col-3.json', 'set/a-col.json']), J(seen['col999'].files));
  c = seen['99001'].c;
  ok('Q variants: the digits-only figure is a figure card (M= link), with the note that it has no parts or sets on file, and the recognition service\'s picture of its number', !!c.bl && c.bl.h === BLCAT + 'M=99001' && /目錄裡沒有這一款的零件和套組資料/.test(c.help) && c.img === 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/99001/0.webp' && !c.ph, J([c.bl, c.help, c.img, c.ph]));
  c = seen['col999'].c;
  ok('Q variants: the letters+digits set is a set card (S= link) with its figure', !!c.bl && c.bl.h === BLCAT + 'S=col999-1' && c.figs.length === 1 && c.figs[0].h === '#find=st003', J([c.bl, c.figs]));
  c = seen['8804-10'].c; s = seen['8804-10'].s;
  ok('Q variants: "8804-10" is shown under its BrickLink number col04-10 (name, tag, S= link, picture)', s.name === 'Sailor' && s.tags === 'col04-10|套組|Collectible Minifigures' && !!c.bl && c.bl.h === BLCAT + 'S=col04-10' && c.img === RB + 'sets/8804-10/13891.jpg', J([s.name, s.tags, c.bl, c.img]));
  ok('Q variants: "8804-10" has its details on the card like any other set (year, pieces, the figure inside, copy button for col04-10), plus the row "Rebrickable 編號 8804-10"', c.dt === '年份|主題|零件數|人偶|編號|Rebrickable 編號' && c.dd[5] === '8804-10' &&
    c.figs.length === 1 && c.figs[0].h === '#find=col058' && c.copy === 'col04-10' && c.dmsg === null, J([c.dt, c.dd, c.figs, c.copy, c.dmsg]));
  ok('Q variants: "8804-10": the source note links to Rebrickable under Rebrickable\'s own number', c.src === 'https://rebrickable.com/sets/8804-10/', c.src);
  ok('Q variants: "8804-10": the browser title carries the BrickLink number', s.title === '查編號 col04-10｜積木人偶掃描器', s.title);
  c = seen['ＳＴ００４'].c;
  ok('Q card: a figure without a catalogue picture gets the recognition service\'s picture of its number, without a referrer', c.img === 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/st004/0.webp' && c.ref === 'no-referrer' && !c.ph, J([c.img, c.ref, c.ph]));
  ok('Q BigGo: each number is asked once however often it is shown, the old three-digit spelling once more, numbers no shop uses not at all',
    J(asked()) === J(['LEGO st003', 'LEGO 75810', 'LEGO st004', 'LEGO sw0585', 'LEGO sw585']), J(asked()));
  // the rewritten address replaced the typed one: one step back is the look-up before it
  await go(p, () => p.goBack());
  s = await snap(p);
  ok('Q address: Back from a rewritten address goes to the look-up before it, not to the spelling that was typed', s.hash === '#find=col04-10' && s.id === 'col04-10' && s.box === 'col04-10', J([s.hash, s.id, s.box]));
  await go(p, () => p.goForward());
  s = await snap(p);
  ok('Q address: Forward returns to the canonical address', s.hash === '#find=sw0585' && s.id === 'sw0585' && s.box === 'sw0585', J([s.hash, s.id, s.box]));

  /* ===== 5. 回到掃描, and nothing of this went into the scan history ===== */
  await p.click('#results .actions a[href="#scan"]'); await idlePage(p);
  s = await snap(p);
  ok('Q 回到掃描: back on the idle scan page with an empty box', s.hash === '#scan' && scanChrome(s) && s.box === '' && s.state === 'idle' && s.head === null, J(s));
  ok('Q history: typed look-ups are not stored in the scan history', await stored(p, 'mfs.history') === null);
  await p.click('.tabbar a[data-tab="history"]'); await p.waitForSelector('#histBody .empty');
  ok('Q history: the 紀錄 page is still empty after a dozen look-ups', await p.locator('#histBody [data-act="hist-open"]').count() === 0 && /還沒有掃描紀錄/.test(await p.locator('#histBody').textContent()));
  // 320 px wide
  await p.setViewportSize({ width: 320, height: 640 });
  await mark(p); await p.goto(URL0 + '#find=st003'); await fresh(p); await settleTw(p);
  s = await snap(p);
  ok('Q card: no sideways overflow at 320 px', s.name === 'Will Byers' && s.over <= 0, s.name + ' ' + s.over);
  await x.close();

  /* ===== 6. the camera ===== */
  useCat(); tw.hits = []; reqs = [];
  { // when that picture is not there either: the placeholder, once - no second request, no loop
    const y = await mk({ hasTouch: true }), got = [], was = [tw.hits, cat.hits]; await y.route('https://storage.googleapis.com/**', r => { got.push(r.request().url()); return r.fulfill({ status: 404, body: '' }); });
    const w = await y.newPage(); watch(w); await w.goto(URL0 + '#find=st004'); await fresh(w); await w.waitForTimeout(700); const f = await card(w);
    ok('Q card: when that picture fails too there is one placeholder, after one request', f.img === null && f.ph && got.join() === 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/st004/0.webp' && await w.locator('.match > .thumb').count() === 1, J([f.img, f.ph, got])); await y.close(); [tw.hits, cat.hits] = was; }
  const xc = await mk({ hasTouch: true }); const cm = await xc.newPage(); watch(cm);
  await openScan(cm); await cm.waitForSelector('#formFind');
  await cm.click('[data-act="cam-start"]'); await cm.waitForSelector('#stage[data-state="live"]', { timeout: 15000 });
  s = await snap(cm);
  ok('Q camera: the box is hidden while the camera is live', !s.form && s.state === 'live' && s.live, J([s.form, s.state, s.live]));
  await mark(cm); await cm.evaluate(() => { location.hash = '#find=st003'; }); await fresh(cm);
  s = await snap(cm);
  ok('Q camera: opening a look-up address while the camera is live stops it and shows the look-up with the box', chrome(s) && s.name === 'Will Byers' && s.state !== 'live' && await cm.evaluate(() => document.querySelector('#video').srcObject === null), J([s.form, s.state, s.name]));
  await cm.goBack(); await idlePage(cm);
  s = await snap(cm);
  ok('Q camera: Back from that look-up is the idle scan page with the box, the camera stays off', scanChrome(s) && s.state === 'idle' && !s.live, J([s.form, s.state, s.live]));
  await cm.click('[data-act="cam-start"]'); await cm.waitForSelector('#stage[data-state="live"]', { timeout: 15000 }); await cm.waitForTimeout(400);
  fakeItems = [item('st003', 'Will Byers', 0.87, { category: 'Stranger Things' })];
  await scanBy(cm, () => cm.click('.shutter'));
  s = await snap(cm);
  ok('Q camera: after the photo is taken the box is back above the photo', s.form && s.state === 'shot' && s.head === '最可能的結果', J([s.form, s.state, s.head]));
  await xc.close();

  /* ===== 7. moving between look-ups: Back, Forward, scroll position, quick second taps ===== */
  useCat(); tw.hits = []; tw.body = prices;
  const xn = await mk({ hasTouch: true }); const n = await xn.newPage(); watch(n);
  await openScan(n); await n.waitForSelector('#formFind');
  await n.evaluate(() => {
    window.__hc = []; window.__ck = [];
    window.addEventListener('hashchange', () => window.__hc.push(performance.now()));      // added after the page's own listener: runs right after route()
    document.addEventListener('click', e => { window.__y = Math.round(window.scrollY); const a = e.target && e.target.closest ? e.target.closest('a') : null;
      window.__ck.push({ t: performance.now(), prevented: e.defaultPrevented, href: a ? a.getAttribute('href') : null }); }, true);
  });
  const lenN = (await snap(n)).len;
  await find(n, 'st003'); await settleTw(n);
  await n.click('.detail [data-act="part-have"][data-i="0"]'); await n.waitForFunction(() => /已有 1／13/.test(document.querySelector('#partsHead').textContent));
  await n.locator('.slist a[href="#find=75810-1"]').scrollIntoViewIfNeeded();
  await go(n, () => n.click('.slist a[href="#find=75810-1"]')); await settleTw(n);
  const y1 = await n.evaluate(() => window.__y);
  s = await snap(n);
  ok('Q nav: tapping a set in a figure\'s list opens that set, as a new history entry', s.hash === '#find=75810-1' && s.name === 'The Upside Down' && s.box === '75810-1' && chrome(s) && s.len === lenN + 2, J([s.hash, s.name, s.box, s.len - lenN]));
  ok('Q nav: the figure page was scrolled when the set was tapped, the newly opened page starts at the top', y1 > 100 && s.y === 0, y1 + ' -> ' + s.y);
  ok('Q focus: after a tap on a link inside the details the new result heading has focus', s.focus === 'H2#resHead', s.focus);
  await n.locator('.flist a[href="#find=st004"]').scrollIntoViewIfNeeded();
  await go(n, () => n.click('.flist a[href="#find=st004"]')); await settleTw(n);
  const y2 = await n.evaluate(() => window.__y);
  s = await snap(n);
  ok('Q nav: tapping a figure in the set\'s list opens that figure, again at the top', s.hash === '#find=st004' && s.name === 'Mike Wheeler' && s.box === 'st004' && chrome(s) && s.len === lenN + 3 && y2 > 100 && s.y === 0, J([s.hash, s.name, s.box, s.len - lenN, y2, s.y]));
  await go(n, () => n.goBack()); let yy = await scrolled(n, y2);
  s = await snap(n);
  ok('Q nav: Back shows the set again, scrolled to where it was left', s.hash === '#find=75810-1' && s.name === 'The Upside Down' && s.box === '75810-1' && chrome(s) && Math.abs(yy - y2) <= 3, J([s.hash, s.name, s.box, yy, y2]));
  // the price window of this set is closed by Back
  await settleTw(n);
  await n.click('.twrow [data-act="tw-open"]'); await n.waitForSelector('#dlgTw[open]'); await n.waitForTimeout(450);
  const twOpen = await n.evaluate(() => document.querySelector('#twBody').textContent.indexOf('75810') >= 0);
  await go(n, () => n.goBack()); yy = await scrolled(n, y1);
  s = await snap(n); c = await card(n);
  ok('Q nav: Back again shows the figure, scrolled to where it was left, with the part that was ticked', s.hash === '#find=st003' && s.name === 'Will Byers' && s.box === 'st003' && chrome(s) && Math.abs(yy - y1) <= 3 && c.partsHead === '零件清單（已有 1／13）', J([s.hash, s.name, s.box, yy, y1, c.partsHead]));
  ok('Q nav: an open price window of the page being left is closed by Back', twOpen && await n.locator('#dlgTw[open]').count() === 0, String(twOpen));
  await go(n, () => n.goForward());
  s = await snap(n);
  const f1 = [s.hash, s.name, s.box];
  await go(n, () => n.goForward());
  s = await snap(n);
  ok('Q nav: Forward goes the same way again, one page at a time', J(f1) === J(['#find=75810-1', 'The Upside Down', '75810-1']) && s.hash === '#find=st004' && s.name === 'Mike Wheeler' && s.box === 'st004' && chrome(s), J(f1) + ' ' + J([s.hash, s.name, s.box]));
  await go(n, () => n.goBack()); await go(n, () => n.goBack()); await n.goBack(); await idlePage(n);
  s = await snap(n);
  ok('Q nav: Back past the first look-up is the idle scan page with an empty box', s.hash === '#scan' && scanChrome(s) && s.box === '' && s.head === null && s.state === 'idle', J(s));
  await go(n, () => n.goForward()); await settleTw(n);
  s = await snap(n);
  ok('Q nav: Forward from the scan page opens the look-up again', s.hash === '#find=st003' && s.name === 'Will Byers' && chrome(s), J([s.hash, s.name]));
  ok('Q BigGo: going back and forth asked each number once', J(asked().slice().sort()) === J(['LEGO 75810', 'LEGO st003', 'LEGO st004']), J(asked()));

  // --- a second tap that lands right after the page was replaced does nothing
  let quick = null; const gaps = [];
  for (let i = 0; i < 6 && !quick; i++) {
    await n.waitForTimeout(700);
    await n.locator('.slist a[href="#find=75810-1"]').scrollIntoViewIfNeeded(); await n.waitForTimeout(100);
    const before = await n.evaluate(() => { window.__hc = []; window.__ck = []; return localStorage.getItem('mfs.collection'); });
    await n.fastClick('.slist a[href="#find=75810-1"]');
    await n.waitForFunction(() => { const h = document.querySelector('#results .match h2'); return !!h && h.textContent === 'The Upside Down'; });
    await n.fastClick('#results .match [data-act="add"]');
    await n.waitForTimeout(600);
    const r = await n.evaluate(() => ({ gap: window.__ck.length > 1 && window.__hc.length ? window.__ck[1].t - window.__hc[0] : -1, prevented: window.__ck.length > 1 && window.__ck[1].prevented, col: localStorage.getItem('mfs.collection'),
      btn: document.querySelector('#results .match [data-act="add"]').textContent, toast: document.querySelector('#toast').classList.contains('on'), hash: location.hash }));
    gaps.push(Math.round(r.gap));
    if (r.gap >= 0 && r.gap < 330) quick = { same: r.col === before, prevented: r.prevented, btn: r.btn, toast: r.toast, hash: r.hash, gap: Math.round(r.gap) };      // only a tap that really came within the guard's time counts
    else { await mark(n); await n.goBack(); await fresh(n); }
  }
  ok('Q tap guard: a second tap within a third of a second of the page change does nothing (nothing added, no toast)', !!quick && quick.same && quick.prevented && quick.btn === '加入收藏' && !quick.toast && quick.hash === '#find=75810-1', J(quick) + ' ms after the page change: ' + gaps.join());
  if (quick) {
    await n.click('#results .match [data-act="add"]'); await n.waitForTimeout(300);
    col = JSON.parse(await stored(n, 'mfs.collection') || '[]');
    ok('Q tap guard: the same tap a moment later works', col.length >= 1 && col[0].id === '75810-1', J(col.map(r => r.id)));
    await go(n, () => n.goBack());
  }
  // --- the same inside the page, where the timing is exact: an ordinary link is held back, the look-up box is not
  const det = await n.evaluate(() => new Promise(res => {
    window.__ck = [];
    window.addEventListener('hashchange', () => {
      document.querySelector('.tabbar a[data-tab="collection"]').click();
      document.querySelector('#findQ').value = 'st004';
      document.querySelector('#formFind [type="submit"]').click();
      setTimeout(() => res({ held: window.__ck.map(k => k.prevented), hash: location.hash }), 1200);
    }, { once: true });
    location.hash = '#find=sw0585';
  }));
  s = await snap(n);
  ok('Q tap guard: right after a page change a tab tap is held back but a submit of the look-up box goes through', J(det.held) === J([true, false]) && det.hash === '#find=st004' && s.name === 'Mike Wheeler' && chrome(s), J(det) + ' ' + s.name);
  // --- and with a real Enter key in the box (the browser turns Enter into a "click" on the 查詢 button, which the guard must let through)
  let ent = null; const entGaps = [];
  for (let i = 0; i < 10 && !ent; i++) {
    await n.waitForTimeout(700);
    await n.focus('#findQ');
    await n.evaluate(to => { window.__hc = []; window.__ck = []; location.hash = to; }, i % 2 ? '#find=sw0586' : '#find=sw0585');
    await n.fill('#findQ', 'st004'); await n.keyboard.press('Enter');
    await n.waitForTimeout(900);
    const r = await n.evaluate(() => ({ gap: window.__ck.length && window.__hc.length ? window.__ck[0].t - window.__hc[0] : -1, clicks: window.__ck.length, prevented: window.__ck.length ? window.__ck[0].prevented : null, hash: location.hash,
      name: (document.querySelector('#results .match h2') || {}).textContent || null, focus: document.activeElement ? document.activeElement.tagName + '#' + document.activeElement.id : 'none' }));
    entGaps.push(Math.round(r.gap));
    if (r.gap >= 0 && r.gap < 330) ent = r;      // only an Enter that really came within the guard's time counts
  }
  ok('Q tap guard: Enter in the look-up box within a third of a second of a page change still looks the number up', !!ent && ent.clicks === 1 && ent.prevented === false && ent.hash === '#find=st004' && ent.name === 'Mike Wheeler' && ent.focus === 'H2#resHead',
    J(ent) + ' ms after the page change: ' + entGaps.join());

  // --- a look-up left for another tab and back: same page, same place, nothing read again
  await find(n, 'st003'); await settleTw(n);
  await n.evaluate(() => window.scrollTo(0, 420)); await n.waitForTimeout(100);
  cat.hits = []; const twN = tw.hits.length;
  await n.click('.tabbar a[data-tab="collection"]'); await n.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden);
  const sTab = await snap(n);
  await go(n, () => n.goBack()); yy = await scrolled(n, 420);
  s = await snap(n);
  ok('Q nav: a look-up left for the 收藏 tab comes back with Back at the same place, without reading or asking anything again', sTab.title.indexOf('收藏') === 0 && sTab.cur === 'collection=page' && s.hash === '#find=st003' && s.name === 'Will Byers' && chrome(s) &&
    Math.abs(yy - 420) <= 3 && files().length === 0 && tw.hits.length === twN, J([sTab.title, sTab.cur, s.hash, s.name, yy, files(), tw.hits.length - twN]));
  // --- a set list that was opened up: Back must show the set that was tapped again.
  // 再列出 is tapped twice in a row: the second tap lands on the set row that appears under the finger and must do nothing
  let dbl = null, firstEight = 0, moreText = '', opened = null; const dblGaps = [];
  for (let i = 0; i < 5 && !dbl; i++) {
    if (i) await find(n, 'st004');
    await find(n, 'sw0586');
    c = await card(n); firstEight = c.sets.length;
    await n.evaluate(() => document.querySelector('.detail [data-act="sets-more"]').scrollIntoView({ block: 'center' })); await n.waitForTimeout(600);
    moreText = await n.locator('.detail [data-act="sets-more"]').textContent();
    const bb = await n.locator('.detail [data-act="sets-more"]').boundingBox(), y0 = await n.evaluate(() => { window.__ck = []; return Math.round(window.scrollY); });
    await n.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); await n.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2);
    await n.waitForFunction(() => window.__ck.length >= 2, null, { timeout: 5000 }).catch(() => {}); await n.waitForTimeout(600);
    const r = await n.evaluate(() => { const k = window.__ck; return { taps: k.length, gap: k.length > 1 ? Math.round(k[1].t - k[0].t) : -1, first: k.length ? k[0].prevented : null, second: k.length > 1 ? k[1].prevented : null, on: k.length > 1 ? k[1].href : null, hash: location.hash }; });
    if (r.hash !== '#find=sw0586') await go(n, () => n.goBack());      // the second tap went through (too late for the guard, or the guard is gone): back to the figure
    opened = await n.evaluate(y => { const a = document.activeElement, nine = document.querySelector('.detail .slist li:nth-child(9) a'); return { y0: y, y1: Math.round(window.scrollY), focus: a && a.getAttribute ? a.getAttribute('href') : null, ninth: nine ? nine.getAttribute('href') : null,
      rows: document.querySelectorAll('.detail .slist li').length, more: !!document.querySelector('.detail [data-act="sets-more"]'), hash: location.hash }; }, y0);
    dblGaps.push(r.gap);
    if (r.gap >= 0 && r.gap < 330) dbl = r;      // only a second tap that really came within the guard's time counts
  }
  ok('Q card (figure): 再列出 12 個套組 shows all 20 sets without moving the page, and puts the focus on the first of the new rows', firstEight === 8 && moreText === '再列出 12 個套組' && !!opened && !opened.more && opened.rows === 20 && opened.y0 > 0 &&
    Math.abs(opened.y1 - opened.y0) <= 1 && opened.focus === '#find=76008-1' && opened.focus === opened.ninth && opened.hash === '#find=sw0586', J([firstEight, moreText, opened]));
  ok('Q tap guard: a second tap on 再列出 lands on the set row that appears under the finger and does nothing', !!dbl && dbl.taps === 2 && dbl.first === false && dbl.second === true && /^#find=760\d\d-1$/.test(dbl.on || '') && dbl.hash === '#find=sw0586',
    J(dbl) + ' ms between the taps: ' + dblGaps.join());
  if (await n.locator('.detail [data-act="sets-more"]').count()) {      // not opened up as it should be (the checks above say so): open it, so that the rest can run
    await n.click('.detail [data-act="sets-more"]'); await n.waitForFunction(() => document.querySelectorAll('.detail .slist li').length === 20);
  }
  await n.locator('.slist a[href="#find=75999-1"]').scrollIntoViewIfNeeded();
  await go(n, () => n.click('.slist a[href="#find=75999-1"]'));
  const y3 = await n.evaluate(() => window.__y);
  s = await snap(n); c = await card(n);
  ok('Q card (set): a set without figures or picture says so and gets the placeholder', firstEight === 8 && s.hash === '#find=75999-1' && s.name === 'Empty Box' && /目錄裡沒有記錄這個套組有人偶/.test(c.help) && c.figs.length === 0 && c.ph && c.dt === '年份|主題|零件數|編號', J([firstEight, s.hash, s.name, c.help, c.ph, c.dt]));
  await go(n, () => n.goBack()); yy = await scrolled(n, y3);
  const backTo = await n.evaluate(() => { const a = document.querySelector('.detail .slist a[href="#find=75999-1"]'), r = a ? a.getBoundingClientRect() : null;
    return { rows: document.querySelectorAll('.detail .slist li').length, link: !!a, inView: !!r && r.top >= 0 && r.bottom <= window.innerHeight, more: !!document.querySelector('.detail [data-act="sets-more"]') }; });
  s = await snap(n);
  ok('Q nav: Back to a figure whose set list had been opened up shows the tapped set again, at the same scroll position', s.hash === '#find=sw0586' && s.name === 'Clone Commander' && backTo.link && backTo.inView && Math.abs(yy - y3) <= 3, J([s.hash, s.name, backTo, yy, y3]));
  ok('Q nav: after that Back the set list is still opened up (all 20 rows, no 再列出 button)', backTo.rows === 20 && !backTo.more && y3 > 100, J([backTo, y3]));
  // a fresh look-up of the same number starts with the short list; the opened-up one still belongs to the earlier history entry
  const listNow = () => n.evaluate(() => ({ rows: document.querySelectorAll('.detail .slist li').length, more: (document.querySelector('.detail [data-act="sets-more"]') || {}).textContent || null, y: Math.round(window.scrollY) }));
  await find(n, 'st004'); await find(n, 'sw0586');
  s = await snap(n);
  const shortAgain = await listNow();
  ok('Q nav: a fresh look-up of the same number starts with the short set list again, at the top', s.hash === '#find=sw0586' && s.name === 'Clone Commander' && shortAgain.rows === 8 && shortAgain.more === '再列出 12 個套組' && shortAgain.y === 0, J([s.hash, shortAgain]));
  await go(n, () => n.goBack()); await go(n, () => n.goBack());
  s = await snap(n);
  const longAgain = await listNow();
  ok('Q nav: two steps Back, the earlier entry of that number is still opened up', s.hash === '#find=sw0586' && longAgain.rows === 20 && longAgain.more === null, J([s.hash, longAgain]));
  await xn.close();

  /* ===== 8. the photo result is kept while a number is looked up ===== */
  useCat(); tw.hits = []; tw.body = prices; reqs = []; apiMode = 'ok'; apiDelay = 120;
  fakeItems = [item('st003', 'Will Byers', 0.87, { category: 'Stranger Things' }), item('st004', 'Mike Wheeler', 0.6, { category: 'Stranger Things' })];
  const xs = await mk({ hasTouch: true }); const sc = await xs.newPage(); watch(sc);
  await openScan(sc); await sc.evaluate(() => { document.addEventListener('click', () => { window.__y = Math.round(window.scrollY); }, true); });
  await scanBy(sc, () => pick(sc)); await sc.waitForSelector('.detail #partsHead'); await settleTw(sc);
  await sc.click('.detail [data-act="part-have"][data-i="0"]'); await sc.waitForFunction(() => /已有 1／13/.test(document.querySelector('#partsHead').textContent));
  const blob = await sc.evaluate(() => document.querySelector('#shotImg').getAttribute('src'));
  const hist0 = await stored(sc, 'mfs.history');
  s = await snap(sc);
  ok('Q parked: the photo result is on screen with its photo and details', s.head === '最可能的結果' && s.name === 'Will Byers' && !s.typed && s.state === 'shot' && /^blob:/.test(blob) && scanChrome(s) && JSON.parse(hist0).length === 1, J([s.head, s.name, s.state, blob.slice(0, 5)]));
  const thumbScan = (await card(sc)).thumb;
  await sc.locator('.detail .slist a[href="#find=75810-1"]').scrollIntoViewIfNeeded();
  await go(sc, () => sc.click('.detail .slist a[href="#find=75810-1"]')); await settleTw(sc);
  s = await snap(sc);
  const thumbTyped = (await card(sc)).thumb;
  ok('Q card: a typed card and a photo result use the same 96 px thumbnail', thumbScan === '96x96' && thumbTyped === thumbScan, thumbScan + ' / ' + thumbTyped);
  ok('Q parked: tapping a set in the photo result\'s details opens the look-up; the button below now says 回到剛才的掃描結果', s.hash === '#find=75810-1' && s.name === 'The Upside Down' && chrome(s) && s.tail === '回到剛才的掃描結果→#scan' && s.y === 0, J([s.hash, s.name, s.tail, s.y]));
  await go(sc, () => sc.click('#results .actions a[href="#scan"]'));
  s = await snap(sc); c = await card(sc);
  ok('Q parked: 回到剛才的掃描結果 puts the photo result back: photo, candidates, similarity, parts progress', s.hash === '#scan' && scanChrome(s) && s.box === '' && s.head === '最可能的結果' && s.name === 'Will Byers' && !s.typed && s.state === 'shot' &&
    await sc.evaluate(b => document.querySelector('#shotImg').getAttribute('src') === b && document.querySelector('#shotImg').naturalWidth > 0, blob) && c.conf > 0 && c.partsHead === '零件清單（已有 1／13）' &&
    await sc.locator('#results .alts .alt').count() === 1 && /再拍一張|換一張照片/.test(s.tail), J([s.hash, s.box, s.head, s.name, s.state, s.shot, c.conf, c.partsHead, s.tail]));
  await sc.locator('.detail .slist a[href="#find=75810-1"]').scrollIntoViewIfNeeded();
  await go(sc, () => sc.click('.detail .slist a[href="#find=75810-1"]'));
  const yScan = await sc.evaluate(() => window.__y);
  await go(sc, () => sc.goBack()); yy = await scrolled(sc, yScan);
  s = await snap(sc); c = await card(sc);
  ok('Q parked: Back from the look-up also puts the photo result back, scrolled to where it was', s.hash === '#scan' && scanChrome(s) && s.head === '最可能的結果' && s.name === 'Will Byers' && s.state === 'shot' && /^blob:/.test(s.shot) && c.partsHead === '零件清單（已有 1／13）' &&
    yScan > 100 && Math.abs(yy - yScan) <= 3, J([s.hash, s.head, s.name, s.state, s.shot, c.partsHead, yScan, yy]));
  ok('Q parked: coming back did not scan again, did not ask BigGo again, and the history has the one scan only', reqs.length === 1 && J(asked().slice().sort()) === J(['LEGO 75810', 'LEGO st003']) && await stored(sc, 'mfs.history') === hist0, reqs.length + ' ' + J(asked()));
  // --- a number that is not found, over a photo result; then away through the tabs
  await find(sc, 'zz999');
  s = await snap(sc);
  const tailNone = s.tail, headNone = s.head;
  await sc.click('.tabbar a[data-tab="collection"]'); await sc.waitForFunction(() => location.hash === '#collection');
  await go(sc, () => sc.click('.tabbar a[data-tab="scan"]'));
  s = await snap(sc);
  ok('Q parked: a not-found look-up over a photo result also offers 回到剛才的掃描結果; the 掃描 tab puts the photo result back with an empty box', headNone === '目錄裡找不到「zz999」' && tailNone === '回到剛才的掃描結果→#scan' && s.hash === '#scan' && scanChrome(s) &&
    s.box === '' && s.head === '最可能的結果' && s.name === 'Will Byers' && s.state === 'shot' && /^blob:/.test(s.shot), J([headNone, tailNone, s.hash, s.box, s.head, s.state]));
  // --- a look-up started while marking an area of the photo
  await sc.click('#results [data-act="crop"]'); await sc.waitForSelector('#results [data-act="crop-go"]');
  await find(sc, 'st004');
  const tailCrop = (await snap(sc)).tail;
  await go(sc, () => sc.goBack());
  s = await snap(sc);
  ok('Q parked: a look-up started while marking an area returns to the photo result itself, not to the marking screen', tailCrop === '回到剛才的掃描結果→#scan' && s.head === '最可能的結果' && s.name === 'Will Byers' && s.state === 'shot' &&
    await sc.locator('#results [data-act="crop-go"]').count() === 0 && await sc.locator('#results [data-act="crop"]').count() === 1, J([tailCrop, s.head, s.name, s.state]));
  // --- a file that is not a picture, chosen on a look-up page
  await go(sc, () => sc.goForward());
  await sc.setInputFiles('#file', { name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not a picture') });
  await sc.waitForFunction(() => document.querySelector('#toast').classList.contains('on') && /不是瀏覽器讀得懂的圖片/.test(document.querySelector('#toastMsg').textContent));
  s = await snap(sc);
  ok('Q a file that is not a picture, chosen on a look-up page, leaves the look-up and the photo result behind it alone', s.hash === '#find=st004' && chrome(s) && s.name === 'Mike Wheeler' && s.box === 'st004' && s.tail === '回到剛才的掃描結果→#scan', J([s.hash, s.name, s.box, s.tail]));
  // --- a new photo from a look-up page
  fakeItems = [item('sw0002', 'Boba Fett', 0.9)];
  await mark(sc); await scanBy(sc, () => pick(sc)); await fresh(sc);
  s = await snap(sc);
  ok('Q new scan from a look-up page: the address is #scan, the title 掃描, the box empty, the new photo result shows', s.hash === '#scan' && scanChrome(s) && s.box === '' && s.head === '最可能的結果' && s.name === 'Boba Fett' && s.state === 'shot' && /^blob:/.test(s.shot) &&
    await sc.evaluate(b => document.querySelector('#shotImg').getAttribute('src') !== b, blob) && /再拍一張|換一張照片/.test(s.tail), J([s.hash, s.title, s.box, s.head, s.name, s.state, s.tail]));
  ok('Q new scan from a look-up page: the photo result that was put aside is dropped', await parkedGone(sc) === true, String(await parkedGone(sc)));
  // --- a scan-history entry opened from a look-up page
  await find(sc, '75810');
  s = await snap(sc);
  const tailB = s.tail;
  await sc.click('.tabbar a[data-tab="history"]'); await sc.waitForSelector('#histBody [data-act="hist-open"]');
  const histRows = await sc.evaluate(() => Array.from(document.querySelectorAll('#histBody [data-act="hist-open"] .sub')).map(e => e.textContent.split('・')[0]));
  ok('Q history: after two scans and several look-ups the 紀錄 page lists the two scans only', J(histRows) === J(['sw0002', 'st003']) && J(JSON.parse(await stored(sc, 'mfs.history')).map(h => h.items[0].id)) === J(['sw0002', 'st003']), J(histRows));
  await mark(sc); await sc.click('#histBody [data-act="hist-open"][data-i="1"]'); await fresh(sc);
  s = await snap(sc); c = await card(sc);
  ok('Q history entry opened from a look-up: it shows as 當時的結果 on the scan page with its thumbnail and details', tailB === '回到剛才的掃描結果→#scan' && s.hash === '#scan' && scanChrome(s) && s.head === '當時的結果' && s.name === 'Will Byers' && !s.typed && s.state === 'shot' &&
    /^data:image\/jpeg/.test(s.shot) && c.partsHead === '零件清單（已有 1／13）', J([tailB, s.hash, s.title, s.head, s.name, s.state, s.shot, c.partsHead]));
  ok('Q history entry opened from a look-up: the photo result that was put aside is dropped', await parkedGone(sc) === true, String(await parkedGone(sc)));
  ok('Q history entry opened from a look-up: the box is emptied', s.box === '', s.box);
  await xs.close();

  // --- a scan that is still running, or failed, is not kept
  useCat(); tw.hits = []; reqs = []; apiDelay = 3000;
  fakeItems = [item('sw0002', 'Boba Fett', 0.9)];
  const xl = await mk({ hasTouch: true }); const sl = await xl.newPage(); watch(sl);
  await openScan(sl); await sl.waitForSelector('#formFind');
  await pick(sl); await sl.waitForSelector('#stage.busy');
  for (let i = 0; i < 300 && !reqs.length; i++) await sl.waitForTimeout(30);      // the photo is really on its way (the page shrinks it first), so there is an answer that will come late
  const t0 = Date.now();
  await find(sl, 'st004');
  s = await snap(sl);
  const tailL = s.tail, nameL = s.name;
  await sl.click('#results .actions a[href="#scan"]'); await idlePage(sl);
  await sl.waitForTimeout(Math.max(0, 3600 - (Date.now() - t0)));      // past the moment the recognition answer would have arrived
  s = await snap(sl);
  ok('Q a scan still running is not kept: the look-up offers 回到掃描, which is the idle page; the late answer changes nothing and is not recorded', nameL === 'Mike Wheeler' && tailL === '回到掃描→#scan' && s.hash === '#scan' && scanChrome(s) && s.state === 'idle' && s.head === null &&
    s.shot === '' && !(await sl.evaluate(() => document.querySelector('#stage').classList.contains('busy'))) && await stored(sl, 'mfs.history') === null && reqs.length === 1, J([nameL, tailL, s.hash, s.state, s.head, s.shot, reqs.length]));
  apiDelay = 120; apiMode = 'fail';
  await pick(sl); await sl.waitForSelector('#results .errbox');
  const errHead = await sl.locator('#resHead').textContent();
  await find(sl, 'st003');
  s = await snap(sl);
  const tailF = s.tail;
  await sl.goBack(); await idlePage(sl);
  s = await snap(sl);
  ok('Q a failed scan is not kept: the look-up offers 回到掃描, and Back is the idle page without the error', errHead === '這次沒掃成功' && tailF === '回到掃描→#scan' && scanChrome(s) && s.state === 'idle' && s.head === null && s.shot === '' && await sl.locator('#results .errbox').count() === 0, J([errHead, tailF, s.state, s.head, s.shot]));
  apiMode = 'ok';
  await xl.close();

  /* ===== 9. not found, not a number, hostile and broken addresses ===== */
  useCat(); tw.hits = []; reqs = [];
  const xw = await mk({ hasTouch: true }); const w = await xw.newPage(); watch(w);
  const wnet = []; w.on('request', r => { if (!/^(data|blob):/.test(r.url())) wnet.push(r.url()); });
  await openScan(w); await w.waitForSelector('#formFind'); await metaRead(w);
  const links = () => w.evaluate(() => Array.from(document.querySelectorAll('#results .card a')).map(a => ({ t: a.textContent.trim(), h: a.getAttribute('href'), host: a.hostname, proto: a.protocol, tg: a.target, rel: a.rel })));
  const safe = l => l.every(a => a.proto === 'https:' && a.tg === '_blank' && /noopener/.test(a.rel) && /noreferrer/.test(a.rel));
  // the first link of a not-found card goes to the 搜尋 page of this site with the text, encoded; it opens in this tab
  const toSearch = (a, text) => !!a && a.t === '到「搜尋」用名稱找' && a.h === '#search=' + encodeURIComponent(text) && a.host === new URL(URL0).hostname && a.tg === '' && a.rel === '';
  wnet.length = 0; cat.hits = [];
  await find(w, 'zz99999'); const srNone = await said(w);
  s = await snap(w); let l = await links();
  ok('Q not found: "zz99999" says the catalogue does not have it, under the look-up title, with 回到掃描', s.head === '目錄裡找不到「zz99999」' && s.hash === '#find=zz99999' && s.box === 'zz99999' && chrome(s) && s.name === null && s.tail === '回到掃描→#scan', J([s.head, s.hash, s.box, s.tail]));
  ok('Q not found: links to search BrickLink and BigGo for it, https, encoded, new tab, no referrer', l.length === 3 && toSearch(l[0], 'zz99999') && l[1].t === '到 BrickLink 搜尋 ↗' && l[1].h === 'https://www.bricklink.com/v2/search.page?q=zz99999' &&
    l[2].t === '到 BigGo 找 ↗' && l[2].h === 'https://biggo.com.tw/s/LEGO%20zz99999/' && safe(l.slice(1)), J(l));
  ok('Q screen reader: a number that is not found is announced, and the heading has focus', srNone === '目錄裡找不到 zz99999' && s.focus === 'H2#resHead', srNone + ' ' + s.focus);
  const plain = await w.evaluate(() => { const k = document.querySelector('#results .card'); return { lists: k.querySelectorAll('ul, ol').length, inApp: k.querySelectorAll('a[href^="#"]').length, near: k.querySelectorAll('a[href^="#find="]').length, notes: Array.from(k.querySelectorAll('p.note')).map(e => e.textContent) }; });
  ok('Q not found: with nothing like it in the files the card is the plain one (no list of near numbers)', plain.lists === 0 && plain.inApp === 1 && plain.near === 0 && toSearch(l[0], 'zz99999') && plain.notes.length === 1 && /^可以查的是人偶的 BrickLink 編號/.test(plain.notes[0]) && /名稱和零件要到「搜尋」頁找/.test(plain.notes[0]), J(plain));
  ok('Q not found: the browser title carries the number that was asked for', s.title === '查編號 zz99999｜積木人偶掃描器', s.title);
  ok('Q privacy (not found): only this site\'s own data files were read, and no address carries the typed text', wnet.length === 2 && wnet.every(u => u.indexOf(URL0 + 'data/') === 0 && u.indexOf('zz99999') < 0) && J(files()) === J(['fig/zz-399.json', 'set/a-zz.json']), J(wnet));
  wnet.length = 0; cat.hits = [];
  await find(w, 'will byers');
  s = await snap(w); l = await links();
  ok('Q not a number: "will byers" is told so, without reading any file', s.head === '「will byers」不是編號' && s.hash === '#find=will%20byers' && s.box === 'will byers' && chrome(s) && wnet.length === 0 && files().length === 0, J([s.head, s.hash, s.box, wnet]));
  ok('Q not a number: the search links carry the text, encoded', l.length === 3 && toSearch(l[0], 'will byers') && l[0].h === '#search=will%20byers' && l[1].h === 'https://www.bricklink.com/v2/search.page?q=will%20byers' && l[2].h === 'https://biggo.com.tw/s/LEGO%20will%20byers/' && safe(l.slice(1)), J(l));
  await mark(w); await w.evaluate(() => { location.hash = '#find='; }); await fresh(w); const srAsk = await said(w);
  s = await snap(w); l = await links();
  ok('Q empty address "#find=": asks for a number, no links, empty box', s.head === '請輸入編號' && s.box === '' && l.length === 0 && chrome(s, '') && s.tail === '回到掃描→#scan' && srAsk === '請輸入編號', J([s.head, s.box, l.length, srAsk]));
  ok('Q empty address "#find=": the browser title is 查編號｜積木人偶掃描器, without a number', s.title === '查編號｜積木人偶掃描器', s.title);
  // hostile text
  const evil = '<img src=x onerror=window.__x=1>';
  await mark(w); await w.goto(URL0 + '#find=%3Cimg%20src%3Dx%20onerror%3Dwindow.__x%3D1%3E'); await fresh(w); await w.waitForTimeout(300);
  s = await snap(w); l = await links();
  let inj = await w.evaluate(() => ({ x: typeof window.__x, img: document.querySelectorAll('#results img, #results [onerror], #results script').length }));
  ok('Q hostile address: markup in the number is shown as text and nothing runs', s.head === '「' + evil + '」不是編號' && s.box === evil && inj.x === 'undefined' && inj.img === 0 && chrome(s), J([s.head, s.box, inj]));
  ok('Q hostile address: the search links stay on BrickLink and BigGo with the text encoded', l.length === 3 && toSearch(l[0], evil) && l[1].host === 'www.bricklink.com' && l[1].h === 'https://www.bricklink.com/v2/search.page?q=' + encodeURIComponent(evil) &&
    l[2].host === 'biggo.com.tw' && l[2].h === 'https://biggo.com.tw/s/' + encodeURIComponent('LEGO ' + evil) + '/' && safe(l.slice(1)), J(l));
  const evil2 = 'st003"><svg onload=window.__x=2>\'';
  await mark(w); await w.goto(URL0 + '#find=' + encodeURIComponent(evil2)); await fresh(w); await w.waitForTimeout(300);
  s = await snap(w); l = await links();
  inj = await w.evaluate(() => ({ x: typeof window.__x, bad: document.querySelectorAll('#results svg:not([aria-hidden]), #results [onload], #results img').length, n: document.querySelectorAll('#results a').length }));
  ok('Q hostile address: quotes and a tag after a real number break out of nothing', s.head === '「' + evil2 + '」不是編號' && s.box === evil2 && inj.x === 'undefined' && inj.bad === 0 && inj.n === 4 && l.length === 3 && toSearch(l[0], evil2) && l[1].host === 'www.bricklink.com' && l[2].host === 'biggo.com.tw' && safe(l.slice(1)), J([s.head, s.box, inj, l.map(a => a.host)]));
  // broken percent-encoding
  const errsBefore = errors.length;
  await mark(w); await w.goto(URL0 + '#find=%E0%A4%A'); await fresh(w);
  s = await snap(w); l = await links();
  ok('Q broken percent-encoding in the address is taken as text, without an error', errors.length === errsBefore && s.head === '「%e0%a4%a」不是編號' && chrome(s) && l.length === 3 && toSearch(l[0], '%e0%a4%a') && l[0].h === '#search=%25e0%25a4%25a' && l[1].h === 'https://www.bricklink.com/v2/search.page?q=%25e0%25a4%25a', J([s.head, l.map(a => a.h), errors.slice(errsBefore)]));
  // over-long input
  const long = 'a1'.repeat(50);
  await mark(w); await w.goto(URL0 + '#find=' + long); await fresh(w);
  s = await snap(w);
  ok('Q over-long address: the text is cut to 60 characters before it is shown or used', s.head === '「' + long.slice(0, 60) + '」不是編號' && s.box === long.slice(0, 60), J([s.head.length, s.box.length]));
  await w.fill('#findQ', ''); await w.locator('#findQ').pressSequentially('1234567890'.repeat(7));
  const typedLen = (await w.inputValue('#findQ')).length;
  await go(w, () => w.press('#findQ', 'Enter'));
  s = await snap(w);
  ok('Q over-long input: the box takes 60 characters and the look-up answers without reading files', typedLen === 60 && s.head === '「' + '1234567890'.repeat(6) + '」不是編號' && chrome(s), typedLen + ' ' + s.head);
  ok('Q BigGo and the recognition service were never contacted for numbers that were not found', tw.hits.length === 0 && reqs.length === 0, J(asked()) + ' ' + reqs.length);
  ok('Q storage: look-ups that found nothing wrote nothing to this device', await w.evaluate(() => Object.keys(localStorage).join()) === '', await w.evaluate(() => Object.keys(localStorage).join()));
  await xw.close();

  /* ===== 10. the price switch, and BigGo out of reach ===== */
  useCat(); tw.hits = []; tw.body = prices;
  const setTw = async (pg, on) => { await pg.click('[data-act="settings"]'); await pg.waitForSelector('#dlgSettings[open]'); await pg.waitForTimeout(450); if (on) await pg.locator('#sTw').check(); else await pg.locator('#sTw').uncheck(); await pg.click('#formSettings [type="submit"]'); await pg.waitForTimeout(450); };
  const xo = await mk({ hasTouch: true }); const o = await xo.newPage(); watch(o);
  await openScan(o); await o.waitForSelector('#formFind'); await setTw(o, false);
  await find(o, 'st003'); await o.waitForTimeout(600);
  c = await card(o); s = await snap(o);
  ok('Q BigGo: with the price switch off a look-up asks nothing and the card has no price row', s.name === 'Will Byers' && c.tw === null && tw.hits.length === 0 && (await stored(o, 'mfs.settings')).indexOf('"tw":false') >= 0, J([s.name, c.tw, asked()]));
  await find(o, '75810'); await o.waitForTimeout(400);
  ok('Q BigGo: still nothing for a set with the switch off', tw.hits.length === 0 && (await card(o)).tw === null, J(asked()));
  await setTw(o, true); await settleTw(o); await o.waitForTimeout(200);
  c = await card(o); s = await snap(o);
  ok('Q BigGo: switching it on while a look-up is shown asks for that number', J(asked()) === J(['LEGO 75810']) && /^NT\$21,500/.test(c.tw || '') && s.hash === '#find=75810-1' && chrome(s), J(asked()) + ' ' + c.tw);
  tw.mode = 'fail'; tw.hits = [];
  await find(o, 'st004'); await settleTw(o); await o.waitForTimeout(200);
  c = await card(o); s = await snap(o);
  ok('Q BigGo out of reach: the typed card keeps its details and offers the BigGo search link instead of prices', s.name === 'Mike Wheeler' && /^讀不到台灣賣場的開價/.test(c.tw || '') && c.twLink === 'https://biggo.com.tw/s/LEGO%20st004/' && c.nParts === 2 && tw.hits.length === 1, J([s.name, c.tw, c.twLink, c.nParts, asked()]));
  tw.mode = 'ok';
  await xo.close();

  /* ===== 11. catalogue trouble ===== */
  useCat(); tw.hits = []; tw.body = prices;
  const xf = await mk({ hasTouch: true }); const f = await xf.newPage(); watch(f);
  await openScan(f); await f.waitForSelector('#formFind'); await metaRead(f);
  cat.mode = 'fail';
  await find(f, 'st003'); const srErr = await said(f);
  s = await snap(f);
  let eb = await f.evaluate(() => { const b = document.querySelector('#results .errbox'); return b ? { text: b.textContent, retry: (b.querySelector('[data-act="find-retry"]') || {}).textContent } : null; });
  ok('Q data file unreachable: a 這次沒查成功 card with 再試一次, under the look-up title, nothing claimed about the number', !!eb && s.head === '這次沒查成功' && /讀不到目錄資料/.test(eb.text) && eb.retry === '再試一次' && !/找不到/.test(eb.text) && s.hash === '#find=st003' && s.box === 'st003' &&
    chrome(s) && s.tail === '回到掃描→#scan' && s.name === null, J([s.head, eb, s.hash, s.tail]));
  ok('Q data file unreachable: announced, heading focused, BigGo not asked', srErr === '這次沒查成功。讀不到目錄資料，可能是網路不穩。' && s.focus === 'H2#resHead' && tw.hits.length === 0, srErr + ' ' + s.focus + ' ' + J(asked()));
  ok('Q data file unreachable: the figure file is asked for once, not once per spelling of the number, and no other figure file', files().filter(h => h.indexOf('fig/') === 0).join() === 'fig/st-0.json' && files().length <= 2, J(files()));
  cat.mode = 'on';
  await go(f, () => f.click('#results [data-act="find-retry"]')); await settleTw(f);
  s = await snap(f);
  ok('Q data file unreachable: 再試一次 finds it once the file can be read, focus on the result heading', s.name === 'Will Byers' && s.head === '編號查詢的結果' && s.hash === '#find=st003' && chrome(s) && s.focus === 'H2#resHead' && J(asked()) === J(['LEGO st003']), J([s.name, s.head, s.focus, asked()]));
  cat.mode = 'fail';
  await find(f, 'sw585');
  s = await snap(f);
  const failHead = s.head, failHash = s.hash, lenF = s.len;
  cat.mode = 'on';
  await find(f, 'sw585', 'button');
  s = await snap(f);
  ok('Q data file unreachable: submitting the same number again from the box is a retry too, without a new history entry', failHead === '這次沒查成功' && failHash === '#find=sw585' && s.name === 'Clone Trooper, 501st Legion' && s.hash === '#find=sw0585' && s.box === 'sw0585' && s.len === lenF, J([failHead, failHash, s.name, s.hash, s.box, s.len - lenF]));
  // --- a slow answer for a look-up that has been replaced must not touch the newer one
  cat.files['fig/hp-0.json'] = { colors: {}, parts: {}, figs: { hp001: { rb: 'fig-000111', name: 'Harry Potter', year: 2001, theme: 'Harry Potter', nsets: 0, parts: [], sets: [] } } };
  cat.files['fig/col-0.json'] = { colors: {}, parts: {}, figs: { col058: { rb: 'fig-000915', name: 'Sailor', year: 2011, theme: 'Collectible Minifigures', nsets: 0, parts: [], sets: [] } } };
  cat.delay = 1500; cat.hits = [];
  await f.fill('#findQ', 'hp1'); await f.press('#findQ', 'Enter'); await hitOf(f, 'fig/hp-0.json');
  const loadingLine = await f.locator('#resHead').textContent();
  cat.delay = 0;
  await find(f, 'st004');
  const sA = await snap(f);
  await f.waitForTimeout(1900);
  s = await snap(f);
  ok('Q a slow answer for a look-up that was replaced leaves the newer look-up, its address and the box alone', loadingLine === '查詢「hp1」…' && sA.name === 'Mike Wheeler' && s.name === 'Mike Wheeler' && s.hash === '#find=st004' && s.box === 'st004' && s.len === sA.len && chrome(s), J([loadingLine, sA.name, s.name, s.hash, s.box, s.len - sA.len]));
  // --- and one that was left with Back before it answered
  cat.delay = 1500; cat.hits = [];
  await f.fill('#findQ', 'col058'); await f.press('#findQ', 'Enter'); await hitOf(f, 'fig/col-0.json');
  cat.delay = 0;
  await go(f, () => f.goBack());
  await f.waitForTimeout(1900);
  s = await snap(f);
  const afterLeft = [s.hash, s.name, s.box];
  await go(f, () => f.goForward());
  s = await snap(f);
  ok('Q a look-up left with Back before it answered does not come back by itself; Forward opens it', J(afterLeft) === J(['#find=st004', 'Mike Wheeler', 'st004']) && s.hash === '#find=col058' && s.name === 'Sailor' && s.box === 'col058' && chrome(s), J(afterLeft) + ' ' + J([s.hash, s.name, s.box]));
  await xf.close();
  // --- no meta.json when the page opened
  useCat(); cat.mode = 'off'; tw.hits = [];
  const xm = await mk({ hasTouch: true }); const m = await xm.newPage(); watch(m);
  await m.goto(URL0 + '#find=st003'); await fresh(m); const srCat = await said(m);
  s = await snap(m);
  eb = await m.evaluate(() => { const b = document.querySelector('#results .errbox'); return b ? { text: b.textContent, retry: (b.querySelector('[data-act="find-retry"]') || {}).textContent } : null; });
  const metaA = cat.hits.filter(h => h === 'meta.json').length;
  const CATMSG = '讀不到目錄檔（data/meta.json）：可能是網路不穩，也可能是這個網站沒有附目錄資料。';
  ok('Q catalogue missing when the page opened: the look-up shows the error card with 再試一次, not "not found"', !!eb && s.head === '這次沒查成功' && eb.retry === '再試一次' && !/找不到/.test(eb.text) && chrome(s) && s.box === 'st003' && metaA >= 2, J([s.head, eb, metaA]));
  ok('Q catalogue missing when the page opened: the card names the file that could not be read (data/meta.json) and says so aloud', !!eb && eb.text === '這次沒查成功' + CATMSG + '再試一次' && srCat === '這次沒查成功。' + CATMSG &&
    s.focus === 'H2#resHead' && s.tail === '回到掃描→#scan' && files().length === 0 && tw.hits.length === 0, J([eb, srCat, s.focus, s.tail, files(), asked()]));
  cat.mode = 'on';
  await go(m, () => m.click('#results [data-act="find-retry"]'));
  s = await snap(m); c = await card(m);
  ok('Q catalogue missing when the page opened: 再試一次 reads meta.json again and finds the number with its details', cat.hits.filter(h => h === 'meta.json').length === metaA + 1 && s.name === 'Will Byers' && s.hash === '#find=st003' && chrome(s) && c.nParts === 12 && c.sets[0].h === '#find=75810-1', J([cat.hits.filter(h => h === 'meta.json').length, metaA, s.name, c.nParts]));
  await go(m, () => m.click('.detail .slist a[href="#find=75810-1"]'));
  s = await snap(m);
  ok('Q catalogue missing when the page opened: after the retry the set files work as well', s.name === 'The Upside Down' && s.hash === '#find=75810-1', J([s.name, s.hash]));
  await xm.close();

  /* ===== 12. opening an address directly, and reloading ===== */
  useCat(); tw.hits = []; tw.body = prices;
  const xd = await mk({ hasTouch: true }); let d = await xd.newPage(); watch(d);
  await d.goto(URL0 + '#find=st003'); await fresh(d); await settleTw(d);
  s = await snap(d); c = await card(d);
  ok('Q direct address: opening …#find=st003 shows the figure with details and price, heading focused', s.name === 'Will Byers' && s.id === 'st003' && s.box === 'st003' && chrome(s) && c.nParts === 12 && /^NT\$300～340/.test(c.tw || '') && s.focus === 'H2#resHead' && s.tail === '回到掃描→#scan', J([s.name, s.box, c.nParts, c.tw, s.focus]));
  await d.reload(); await fresh(d);
  s = await snap(d);
  ok('Q direct address: a reload keeps the look-up', s.hash === '#find=st003' && s.name === 'Will Byers' && s.box === 'st003' && chrome(s), J([s.hash, s.name, s.box]));
  await d.close(); d = await xd.newPage(); watch(d);
  await d.goto(URL0 + '#find=75810'); await fresh(d);
  s = await snap(d);
  const lenD = s.len;
  ok('Q direct address: …#find=75810 becomes …#find=75810-1 in place', s.hash === '#find=75810-1' && s.name === 'The Upside Down' && s.box === '75810-1' && chrome(s), J([s.hash, s.name, s.box]));
  await d.reload(); await fresh(d);
  s = await snap(d);
  ok('Q direct address: a reload of the rewritten address keeps the set, with no extra history entry', s.hash === '#find=75810-1' && s.name === 'The Upside Down' && s.len === lenD, J([s.hash, s.name, s.len, lenD]));
  await d.close(); d = await xd.newPage(); watch(d);
  await d.goto(URL0 + '#find=ST003'); await fresh(d);
  s = await snap(d);
  ok('Q direct address: capitals in the address find the figure', s.name === 'Will Byers' && s.id === 'st003' && s.box === 'st003' && chrome(s), J([s.hash, s.name, s.box]));
  ok('Q direct address: capitals in the address are rewritten to the canonical #find=st003 as well', s.hash === '#find=st003', s.hash);
  await xd.close();

  /* ===== 13. from the collection ===== */
  useCat(); tw.hits = [];
  const xk = await mk({ hasTouch: true }); const k = await xk.newPage(); watch(k);
  await openScan(k);
  await k.evaluate(() => {
    const rows = [{ id: 'zz001', type: 'fig', name: 'Mystery Fig' }, { id: '3001', type: 'part', name: 'Brick 2 x 4' }, { id: '75810-1', type: 'set', name: 'The Upside Down' }, { id: 'ST004', type: 'fig', name: 'Mike in capitals' },
      { id: '75810', type: 'set', name: 'Upside Down, number as on the box' }, { id: 'sw585', type: 'fig', name: 'Clone, three-digit number' }, { id: 'hp001', type: 'fig', name: 'Harry' }];
    for (let i = 0; i < 30; i++) rows.push({ id: 'zz9' + (10 + i), type: 'fig', name: 'Filler ' + i });
    rows.push({ id: 'st003', type: 'fig', name: 'Will Byers', category: 'Stranger Things' });      // last, so the list has to be scrolled to reach it
    localStorage.setItem('mfs.collection', JSON.stringify(rows.map((r, i) => Object.assign({ qty: 1, addedAt: 1700000000000 - i * 1000 }, r))));
  });
  await k.goto(URL0 + '#collection'); await k.reload(); await k.waitForSelector('#colList [data-act="edit"]'); await metaRead(k);
  await k.evaluate(() => { document.addEventListener('click', () => { window.__y = Math.round(window.scrollY); }, true); });
  const slot = () => k.evaluate(() => { const e = document.querySelector('#iInfo'), b = e.querySelector('[data-act="info-row"]'), on = e.getClientRects().length > 0; return { shown: on, text: on ? e.textContent.trim() : '', btn: on && !!b, h: on && b ? Math.round(b.getBoundingClientRect().height) : 0 }; });
  const openRow = async key => { await k.click('#colList [data-act="edit"][data-key="' + key + '"]'); await k.waitForSelector('#dlgItem[open]'); await k.waitForFunction(() => !/查詢目錄資料/.test(document.querySelector('#iInfo').textContent)); };
  const closeRow = async () => { await k.click('#dlgItem [data-act="close-dlg"]'); await k.waitForSelector('#dlgItem:not([open])', { state: 'attached' }); };
  const lenK = (await snap(k)).len, rowsK = await k.locator('#colList [data-act="edit"]').count();
  await openRow('fig:st003');
  let sl0 = await slot();
  ok('Q collection: a figure that is in the catalogue gets a 看完整資料與開價 button in its edit window', sl0.shown && sl0.btn && sl0.text === '看完整資料與開價' && sl0.h >= 44, J(sl0));
  await mark(k); await k.click('#iInfo [data-act="info-row"]'); await fresh(k);
  const yK = await k.evaluate(() => window.__y);
  s = await snap(k);
  ok('Q collection: the button closes the window and opens the look-up of that number, at the top', s.hash === '#find=st003' && s.name === 'Will Byers' && chrome(s) && await k.locator('#dlgItem[open]').count() === 0 && s.len === lenK + 1 && s.tail === '回到收藏' && s.y === 0, J([s.hash, s.name, s.len - lenK, s.y]));
  await k.goBack(); await k.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden); yy = await scrolled(k, yK);
  s = await snap(k);
  ok('Q collection: Back returns to the collection where it was scrolled, with the window closed', s.hash === '#collection' && s.title.indexOf('收藏') === 0 && s.cur === 'collection=page' && !s.scanView && rowsK === 38 && await k.locator('#colList [data-act="edit"]').count() === rowsK &&
    await k.locator('dialog[open]').count() === 0 && yK > 100 && Math.abs(yy - yK) <= 3, J([s.hash, s.title, s.cur, rowsK, yK, yy]));
  await openRow('fig:zz001'); sl0 = await slot();
  ok('Q collection: a figure the catalogue does not have gets a line saying so, no button', sl0.shown && !sl0.btn && sl0.text === '目錄裡沒有這一款的資料。', J(sl0));
  await closeRow(); await openRow('part:3001'); sl0 = await slot();
  ok('Q collection: a part has no such row at all', !sl0.shown && !sl0.btn, J(sl0));
  await closeRow(); await openRow('set:75810-1'); sl0 = await slot();
  const setBtn = sl0.btn;
  await mark(k); await k.click('#iInfo [data-act="info-row"]', { timeout: 5000 }).catch(() => {}); await fresh(k).catch(() => {});
  s = await snap(k);
  ok('Q collection: a set in the catalogue gets the button too, and it opens the set', setBtn && s.hash === '#find=75810-1' && s.name === 'The Upside Down' && chrome(s), J([setBtn, s.hash, s.name]));
  await k.goBack(); await k.waitForFunction(() => location.hash === '#collection');
  await openRow('fig:ST004'); sl0 = await slot();
  const capBtn = sl0.btn;
  await mark(k); await k.click('#iInfo [data-act="info-row"]', { timeout: 5000 }).catch(() => {}); await fresh(k).catch(() => {});
  s = await snap(k);
  ok('Q collection: a number kept in capitals opens the lower-case look-up', capBtn && s.hash === '#find=st004' && s.name === 'Mike Wheeler' && s.box === 'st004', J([capBtn, s.hash, s.name, s.box]));
  await k.goBack(); await k.waitForFunction(() => location.hash === '#collection');
  await openRow('set:75810'); const slSet = await slot(); await closeRow();
  await openRow('fig:sw585'); const slFig = await slot(); await closeRow();
  ok('Q collection: a row kept under a spelling the look-up box accepts (75810, sw585) is not told the catalogue lacks it', slSet.btn && slFig.btn && !/目錄裡沒有/.test(slSet.text + slFig.text), J([slSet, slFig]));
  cat.mode = 'fail';
  await openRow('fig:hp001'); sl0 = await slot();
  ok('Q collection: when the data file cannot be read the row says so instead of "not in the catalogue"', sl0.shown && !sl0.btn && /讀不到目錄資料/.test(sl0.text), J(sl0));
  cat.mode = 'on';
  await xk.close();

  /* ===== 14. numbers that differ only at the end (number + letters for a figure, number + "-N" for a set), with made-up files ===== */
  useCat(); tw.hits = []; tw.body = prices; tw.mode = 'ok'; reqs = [];
  const fg = (name, more) => Object.assign({ rb: 'fig-000001', name: name, year: 2020, theme: 'Near', nsets: 0, parts: [], sets: [] }, more || {});
  const bx = name => ({ name: name, np: 10, theme: 'Near', year: 1979, figs: [] });
  // hp010 itself is not on file; exactly one figure is "hp010 + letters"
  cat.files['fig/hp-0.json'] = { colors: {}, parts: {}, figs: { hp0100: fg('Not near: a digit follows'), hp010abcd: fg('Not near: four letters'), hp010a: fg('Harry, First Version'), hp011: fg('Another number') } };
  // nr001 is not on file; fourteen "nr001 + letter" figures are, written in no particular order, between numbers that only look alike. nr003 has three
  const nr = {};
  'nmklbajcdefghi'.split('').forEach(ch => { nr['nr001' + ch] = fg('Near ' + ch.toUpperCase()); });
  Object.assign(nr, { nr0010: fg('Not near: a digit follows'), nr001abcd: fg('Not near: four letters'), nr001a1: fg('Not near: a letter and a digit'), nr002: fg('Another number'), nr003c: fg('Third C'), nr003a: fg('Third A'), nr003b: fg('Third B') });
  cat.files['fig/nr-0.json'] = { colors: {}, parts: {}, figs: nr };
  // sets: "8" exists only as 8-2 and 8-3, "9" only as 9-2; "7" has two good numbers between keys that are not numbers at all
  cat.files['set/n-0.json'] = { sets: { '8-3': bx('Universal Building Set, Third'), '80-1': bx('Not near: 80'), '8-2': bx('Universal Building Set, Second'), '8-1234': bx('Not near: four digits'), '81-2': bx('Not near: 81'), '9-2': bx('Only Nine'), '6-10': bx('Six, Tenth'), '6-2': bx('Six, Second'), '6-3': bx('Six, Third'),
    '7-3': bx('Seven, Third'), '7-4"><img src=x onerror=window.__x=4>': bx('Hostile'), '7-5 ': bx('Hostile'), '7--6': bx('Hostile'), '7-\u0663': bx('Hostile'), '7-2<script>window.__x=5</script>': bx('Hostile'), '7-2': bx('Seven, Second') } };
  // figures: two good numbers between hostile keys; "__proto__" and "constructor" are real keys of the JSON text
  const xsFigs = { xs001b: fg('Safe B') };
  ['xs001<img src=x onerror=window.__x=1>', 'xs001"><svg onload=window.__x=2>', 'xs001a b', 'xs001AB', 'xs001a<b>', "xs001'onmouseover='window.__x=3", 'xs001javascript:alert(1)', 'xs001\u0430', 'XS001C'].forEach(k => { xsFigs[k] = fg('Hostile'); });
  xsFigs.xs001a = fg('Safe A');
  cat.files['fig/xs-0.json'] = '{"colors":{},"parts":{},"figs":{"__proto__":' + J(fg('Hostile')) + ',"constructor":' + J(fg('Hostile')) + ',' + J(xsFigs).slice(1) + '}';
  // --- files that never answer. The page gives up on a file after 12 s; these three look-ups are started here and read at the very end of the suite
  const heldRoutes = [], hold = route => { heldRoutes.push(route); };
  const cardAfter = pg => pg.evaluate(() => new Promise(res => { const t0 = performance.now(); const iv = setInterval(() => { const b = document.querySelector('#results .errbox'), m = document.querySelector('#results .match, #results .card:not(.errbox)');
    if (b || m || performance.now() - t0 > 40000) { clearInterval(iv); res({ s: Math.round((performance.now() - t0) / 100) / 10, text: b ? b.textContent : m ? 'a result: ' + m.textContent.slice(0, 40) : 'still looking up after 40 s' }); } }, 100); }));
  const hasCat = pg => pg.waitForFunction(() => { try { return !!catalog; } catch (e) { return false; } }, null, { timeout: 8000 }).catch(() => {});
  const xh1 = await mk({ hasTouch: true }); await xh1.route('**/data/set/**', route => route.fulfill({ status: 404, body: 'not found' })); await xh1.route('**/data/fig/**', hold);      // only the figure file hangs
  const hg1 = await xh1.newPage(); watch(hg1); await openScan(hg1); await hg1.waitForSelector('#formFind'); await hasCat(hg1);
  await hg1.fill('#findQ', 'st003'); await hg1.press('#findQ', 'Enter'); const hang1 = cardAfter(hg1);
  const xh2 = await mk({ hasTouch: true }); await xh2.route('**/data/set/**', hold); await xh2.route('**/data/fig/**', hold);      // the figure file and the set file hang
  const hg2 = await xh2.newPage(); watch(hg2); await openScan(hg2); await hg2.waitForSelector('#formFind'); await hasCat(hg2);
  await hg2.fill('#findQ', 'st003'); await hg2.press('#findQ', 'Enter'); const hang2 = cardAfter(hg2);
  const xh3 = await mk({ hasTouch: true }); await xh3.route('**/data/meta.json', hold);      // data/meta.json hangs
  const hg3 = await xh3.newPage(); watch(hg3); await hg3.goto(URL0 + '#find=st003'); const hang3 = cardAfter(hg3);
  const xa = await mk({ hasTouch: true }); const a = await xa.newPage(); watch(a);
  await openScan(a); await a.waitForSelector('#formFind'); await metaRead(a);
  // another spelling of the number on screen: type it, send it, and see what changed (address, box, card, history entries added, focus, title, scroll)
  const sameAs = async (pg, text, canon, how) => {
    const before = await snap(pg);
    await mark(pg); await pg.fill('#findQ', text);
    if (how === 'button') await pg.click('#formFind [type="submit"]'); else await pg.press('#findQ', 'Enter');
    await pg.waitForFunction(v => document.querySelector('#findQ').value === v && document.activeElement !== document.querySelector('#findQ'), canon, { timeout: 8000 }).catch(() => {});
    await pg.waitForTimeout(500);
    const after = await snap(pg);
    return [after.hash, after.box, after.id, after.len - before.len, after.focus, after.title, after.y - before.y];
  };
  // the card on screen, or an empty one when there is none (so that a check can fail instead of the suite stopping)
  const cardOr = async pg => (await card(pg)) || { dd: [], figs: [], sets: [], help: '', dt: '' };
  // tap an in-page link if it is there
  const follow = async (pg, sel) => { if (!(await pg.locator(sel).count())) return false; await go(pg, () => pg.click(sel)); return true; };
  // what the not-found card holds
  const nearOf = pg => pg.evaluate(() => {
    const k = document.querySelector('#results .card'); if (!k) return null;
    const la = Array.from(k.querySelectorAll('ul.slist a'));
    return { head: document.querySelector('#resHead').textContent, notes: Array.from(k.querySelectorAll('p.note')).map(e => e.textContent), ids: la.map(e => (e.querySelector('.mono') || e).textContent.trim()), hrefs: la.map(e => e.getAttribute('href')),
      newTab: la.filter(e => e.target).length, inApp: k.querySelectorAll('a[href^="#"]').length, search: Array.from(k.querySelectorAll('a[href^="#search"]')).map(e => e.textContent.trim() + '→' + e.getAttribute('href') + (e.target ? ' ' + e.target : '')), out: Array.from(k.querySelectorAll('a[target="_blank"]')).map(e => e.getAttribute('href')), all: k.querySelectorAll('a').length,
      bad: document.querySelectorAll('#results img, #results script, #results [onerror], #results [onload], #results [onmouseover], #results svg:not([aria-hidden]), #results b').length, x: typeof window.__x,
      rowH: la.length ? Math.min.apply(null, la.map(e => Math.round(e.getBoundingClientRect().height))) : 0 };
  });
  // --- exactly one near number: it opens
  let lenA = (await snap(a)).len; cat.hits = [];
  await find(a, 'hp010'); const srOne = await said(a);
  s = await snap(a); c = await cardOr(a);
  ok('Q near numbers: "hp010" is not on file but exactly one figure is hp010 + a letter: that figure opens; address, box and title take its number', s.hash === '#find=hp010a' && s.box === 'hp010a' && s.id === 'hp010a' && s.name === 'Harry, First Version' &&
    s.head === '編號查詢的結果' && chrome(s, 'hp010a') && s.len === lenA + 1 && srOne === '查到 hp010a：Harry, First Version' && !!c.bl && c.bl.h === BLCAT + 'M=hp010a' && c.copy === 'hp010a' && s.focus === 'H2#resHead',
    J([s.hash, s.box, s.id, s.name, s.head, s.title, s.len - lenA, srOne, c.bl, c.copy, s.focus]));
  ok('Q near numbers: that look-up read each file once (the figure file, then the set file), nothing more', J(files()) === J(['fig/hp-0.json', 'set/a-hp.json']), J(files()));
  await a.goBack(); await idlePage(a);
  const backOne = (await snap(a)).hash;
  await go(a, () => a.goForward());
  s = await snap(a);
  ok('Q near numbers: the number that was typed is not left in the history (Back is the scan page, Forward the figure)', backOne === '#scan' && s.hash === '#find=hp010a' && s.name === 'Harry, First Version' && s.len === lenA + 1, J([backOne, s.hash, s.name, s.len - lenA]));
  await find(a, 'st004'); await find(a, 'hp10');
  s = await snap(a);
  ok('Q near numbers: the short spelling "hp10" gets to hp010a as well', s.hash === '#find=hp010a' && s.box === 'hp010a' && s.id === 'hp010a' && chrome(s, 'hp010a'), J([s.hash, s.box, s.id, s.title]));
  const nearAgain = await sameAs(a, 'hp010', 'hp010a');
  ok('Q near numbers: typing "hp010" again while hp010a is shown adds no history entry (it is the figure on screen)', J(nearAgain) === J(['#find=hp010a', 'hp010a', 'hp010a', 0, 'H2#resHead', '查編號 hp010a｜積木人偶掃描器', 0]), J(nearAgain));
  await find(a, 'st004');
  s = await snap(a);
  // --- several near numbers: listed on the not-found card
  const twelve = 'abcdefghijkl'.split('').map(ch => 'nr001' + ch);
  lenA = s.len; cat.hits = []; const twA = tw.hits.length;
  await find(a, 'nr001'); const srMany = await said(a);
  s = await snap(a); let nl = await nearOf(a);
  ok('Q near numbers: "nr001" is not on file but fourteen figures are nr001 + a letter: the not-found card lists the first twelve, in order, as look-up links', s.head === '目錄裡找不到「nr001」' && s.hash === '#find=nr001' && s.box === 'nr001' && chrome(s, 'nr001') &&
    s.name === null && !!nl && J(nl.ids) === J(twelve) && J(nl.hrefs) === J(twelve.map(id => '#find=' + id)) && nl.newTab === 0 && nl.inApp === 13 && J(nl.search) === J(['到「搜尋」用名稱找→#search=nr001']) && s.len === lenA + 1, J([s.head, s.hash, s.box, s.title, s.name, nl, s.len - lenA]));
  ok('Q near numbers: the card says what the list is, keeps its two search links (after the one to 搜尋) and 回到掃描, and the count is said aloud', !!nl && nl.notes.length === 2 && nl.notes[0] === '編號開頭一樣的有這幾款，點一個看看：' && /^可以查的是人偶的 BrickLink 編號/.test(nl.notes[1]) &&
    J(nl.out) === J(['https://www.bricklink.com/v2/search.page?q=nr001', 'https://biggo.com.tw/s/LEGO%20nr001/']) && nl.all === 15 && nl.search.length === 1 && s.tail === '回到掃描→#scan' && srMany === '目錄裡找不到 nr001，有 14 款編號開頭一樣' && s.focus === 'H2#resHead' && s.over <= 0 && nl.rowH >= 44,
    J([nl && nl.notes, nl && nl.out, nl && nl.all, s.tail, srMany, s.focus, s.over, nl && nl.rowH]));
  ok('Q near numbers: nothing was asked of BigGo or the recognition service for the list', tw.hits.length === twA && reqs.length === 0, J(asked().slice(twA)) + ' ' + reqs.length);
  const wentL = await follow(a, '#results .card .slist a[href="#find=nr001l"]');
  s = await snap(a);
  const lastOne = [s.hash, s.id, s.name, s.box, s.len - lenA, s.y, chrome(s, 'nr001l')];
  if (wentL) await go(a, () => a.goBack());
  s = await snap(a); nl = await nearOf(a);
  ok('Q near numbers: the twelfth link opens nr001l as a new history entry, and Back returns to the list', J(lastOne) === J(['#find=nr001l', 'nr001l', 'Near L', 'nr001l', 2, 0, true]) && s.hash === '#find=nr001' && s.box === 'nr001' && s.head === '目錄裡找不到「nr001」' &&
    !!nl && J(nl.ids) === J(twelve) && chrome(s, 'nr001'), J([lastOne, s.hash, s.box, s.head, nl && nl.ids]));
  await find(a, 'nr003');
  nl = await nearOf(a);
  const three = ['nr003a', 'nr003b', 'nr003c'], names = { nr003a: 'Third A', nr003b: 'Third B', nr003c: 'Third C' }, went = [], want = [];
  const listed3 = nl ? nl.ids.join() : null;
  for (const id of three) {
    if (!(await follow(a, '#results .card .slist a[href="#find=' + id + '"]'))) { went.push(['no link to ' + id]); continue; }
    s = await snap(a);
    const one = [s.hash, s.id, s.name, s.box, s.head, chrome(s, id)];
    await go(a, () => a.goBack());
    s = await snap(a); nl = await nearOf(a);
    went.push(one.concat([s.hash, s.head, nl ? nl.ids.join() : null]));
  }
  three.forEach(id => want.push(['#find=' + id, id, names[id], id, '編號查詢的結果', true, '#find=nr003', '目錄裡找不到「nr003」', three.join()]));
  ok('Q near numbers: every link of a list opens its own figure, and Back returns to the list each time', listed3 === three.join() && J(went) === J(want), listed3 + ' ' + J(went));
  await find(a, 'nr3');
  s = await snap(a); nl = await nearOf(a);
  ok('Q near numbers: the short spelling "nr3" is offered the same three', s.head === '目錄裡找不到「nr3」' && s.hash === '#find=nr3' && !!nl && J(nl.ids) === J(three), J([s.head, s.hash, nl && nl.ids]));
  // --- sets
  cat.hits = [];
  await find(a, '8'); const srSet = await said(a);
  s = await snap(a); nl = await nearOf(a);
  ok('Q near numbers: a set "8" that exists only as 8-2 and 8-3 gets those two listed', s.head === '目錄裡找不到「8」' && s.hash === '#find=8' && chrome(s, '8') && !!nl && J(nl.ids) === J(['8-2', '8-3']) && J(nl.hrefs) === J(['#find=8-2', '#find=8-3']) &&
    nl.all === 5 && J(nl.search) === J(['到「搜尋」用名稱找→#search=8']) && srSet === '目錄裡找不到 8，有 2 款編號開頭一樣' && J(files()) === J(['set/n-0.json', 'fig/_-0.json']), J([s.head, s.hash, s.title, nl, srSet, files()]));
  await follow(a, '#results .card .slist a[href="#find=8-3"]');
  s = await snap(a); c = await cardOr(a);
  ok('Q near numbers: a listed set opens as a set card', s.hash === '#find=8-3' && s.id === '8-3' && s.name === 'Universal Building Set, Third' && s.tags === '8-3|套組|Near' && !!c.bl && c.bl.h === BLCAT + 'S=8-3' && chrome(s, '8-3'), J([s.hash, s.id, s.name, s.tags, c.bl]));
  await find(a, '6');
  nl = await nearOf(a);
  ok('Q near numbers: a list of sets is in the order of the numbers (6-2, 6-3, 6-10), not of the text (6-10, 6-2, 6-3)', !!nl && J(nl.ids) === J(['6-2', '6-3', '6-10']), J(nl && nl.ids));
  lenA = (await snap(a)).len;
  await find(a, '9');
  s = await snap(a);
  ok('Q near numbers: a set "9" that exists only as 9-2 opens 9-2', s.hash === '#find=9-2' && s.box === '9-2' && s.id === '9-2' && s.name === 'Only Nine' && chrome(s, '9-2') && s.len === lenA + 1, J([s.hash, s.box, s.id, s.name, s.title, s.len - lenA]));
  // --- a number that is only the beginning of others
  await find(a, 'nr00'); const srNo = await said(a);
  s = await snap(a); nl = await nearOf(a);
  ok('Q near numbers: "nr00" is only the beginning of other numbers: the plain not-found card, no list', s.head === '目錄裡找不到「nr00」' && !!nl && nl.ids.length === 0 && nl.inApp === 1 && J(nl.search) === J(['到「搜尋」用名稱找→#search=nr00']) && nl.all === 3 && nl.notes.length === 1 && srNo === '目錄裡找不到 nr00',
    J([s.head, nl, srNo]));
  // --- hostile keys
  await find(a, 'xs001');
  s = await snap(a); nl = await nearOf(a);
  ok('Q near numbers: hostile keys in a figure file never become links or markup: only the two well-formed numbers are listed', s.head === '目錄裡找不到「xs001」' && !!nl && J(nl.ids) === J(['xs001a', 'xs001b']) && J(nl.hrefs) === J(['#find=xs001a', '#find=xs001b']) &&
    nl.all === 5 && nl.inApp === 3 && J(nl.search) === J(['到「搜尋」用名稱找→#search=xs001']) && nl.bad === 0 && nl.x === 'undefined', J([s.head, nl]));
  await find(a, '7');
  s = await snap(a); nl = await nearOf(a);
  ok('Q near numbers: the same for hostile keys in a set file', s.head === '目錄裡找不到「7」' && !!nl && J(nl.ids) === J(['7-2', '7-3']) && J(nl.hrefs) === J(['#find=7-2', '#find=7-3']) && nl.all === 5 && nl.inApp === 3 && J(nl.search) === J(['到「搜尋」用名稱找→#search=7']) && nl.bad === 0 && nl.x === 'undefined', J([s.head, nl]));
  await follow(a, '#results .card .slist a[href="#find=7-2"]');
  s = await snap(a);
  ok('Q near numbers: a link from that list opens the well-formed set, nothing ran', s.hash === '#find=7-2' && s.name === 'Seven, Second' && await a.evaluate(() => typeof window.__x) === 'undefined', J([s.hash, s.name]));
  await xa.close();

  /* ===== 15. the same against the data files the site really serves ===== */
  tw.hits = []; tw.body = prices; tw.mode = 'ok'; reqs = [];
  const xr = await mk({ hasTouch: true }); const realHits = [];
  // registered after the fakes, so it is asked first: in this context data/… comes from the server under test
  await xr.route('**/data/**', route => { realHits.push(new URL(route.request().url()).pathname.split('/data/')[1]); route.continue(); });
  let r = await xr.newPage(); watch(r);
  const openReal = async (pg, h) => { await mark(pg); await pg.goto(URL0 + h); await fresh(pg); await pg.waitForFunction(() => !/查詢/.test((document.querySelector('#results .detail .dmsg') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => {}); };
  await openReal(r, '#find=sw0001');
  s = await snap(r); nl = await nearOf(r);
  const four = ['sw0001a', 'sw0001b', 'sw0001c', 'sw0001d'];
  ok('Q real data: …#find=sw0001 lists sw0001a to sw0001d', s.head === '目錄裡找不到「sw0001」' && s.hash === '#find=sw0001' && chrome(s, 'sw0001') && !!nl && J(nl.ids) === J(four) && J(nl.hrefs) === J(four.map(id => '#find=' + id)) &&
    realHits.indexOf('meta.json') >= 0 && realHits.indexOf('fig/sw-0.json') >= 0, J([s.head, s.hash, s.title, nl && nl.ids, realHits]));
  const wentC = await follow(r, '#results .card .slist a[href="#find=sw0001c"]');
  s = await snap(r); c = await cardOr(r);
  ok('Q real data: sw0001c from that list opens with its details (5 parts, 37 sets), and Back returns to the list', s.hash === '#find=sw0001c' && s.id === 'sw0001c' && s.name === 'Battle Droid, One Bent Arm, One Straight Arm' && s.tags === 'sw0001c|人偶|Star Wars' &&
    c.nParts === 5 && c.setsHead === '出現在這些套組（37）' && c.src === 'https://rebrickable.com/minifigs/fig-002330/', J([s.hash, s.id, s.name, s.tags, c.nParts, c.setsHead, c.src]));
  if (wentC) await go(r, () => r.goBack());
  nl = await nearOf(r);
  const backReal = nl ? nl.ids.join() : null;
  await openReal(r, '#find=8');
  s = await snap(r); nl = await nearOf(r);
  ok('Q real data: …#find=8 lists 8-2, 8-3 and 8-4', backReal === four.join() && s.head === '目錄裡找不到「8」' && s.hash === '#find=8' && !!nl && J(nl.ids) === J(['8-2', '8-3', '8-4']) && J(nl.hrefs) === J(['#find=8-2', '#find=8-3', '#find=8-4']), J([backReal, s.head, s.hash, nl && nl.ids]));
  const sailorCard = async (pg, h) => { await openReal(pg, h); const ss = await snap(pg), cc = await cardOr(pg);
    return [ss.hash, ss.box, ss.id, ss.name, ss.tags, ss.title, cc.dt, cc.dd[cc.dd.length - 1], cc.copy, cc.dmsg, cc.figs.map(g => g.h).join(), cc.src, cc.bl ? cc.bl.h : null, cc.img]; };
  const sailorWant = ['#find=col04-10', 'col04-10', 'col04-10', 'Sailor', 'col04-10|套組|Collectible Minifigures / Series 4 Minifigures', '查編號 col04-10｜積木人偶掃描器', '年份|主題|零件數|人偶|編號|Rebrickable 編號', '8804-10', 'col04-10', null,
    '#find=col058', 'https://rebrickable.com/sets/8804-10/', BLCAT + 'S=col04-10', RB + 'sets/8804-10/13891.jpg'];
  const viaRb = await sailorCard(r, '#find=8804-10');
  ok('Q real data: …#find=8804-10 shows col04-10 (Sailor) with the row "Rebrickable 編號 8804-10"', J(viaRb) === J(sailorWant), J(viaRb));
  await r.close(); r = await xr.newPage(); watch(r);      // a new page, so nothing is remembered from the look-up above
  const viaBl = await sailorCard(r, '#find=col04-10');
  ok('Q real data: …#find=col04-10, opened first on a new page, shows the same card with the same row', J(viaBl) === J(sailorWant), J(viaBl));
  await openReal(r, '#find=71037-1');
  s = await snap(r); c = await cardOr(r);
  ok('Q real data: …#find=71037-1 shows the random bag of series 24', s.hash === '#find=71037-1' && s.id === '71037-1' && s.name === 'Series 24 - Random Bag' && s.tags === '71037-1|套組|Collectible Minifigures / Series 24 Minifigures' && chrome(s, '71037-1') &&
    c.dmsg === null && c.copy === '71037-1' && !!c.bl && c.bl.h === BLCAT + 'S=71037-1' && c.dt === '年份|主題|編號|Rebrickable 編號' && c.dd[0] === '2023' && c.dd[3] === '71037-0' && c.figs.length === 0 && /目錄裡沒有記錄這個套組有人偶/.test(c.help) &&
    c.src === 'https://rebrickable.com/sets/71037-0/' && c.img === RB + 'sets/71037-0/130600.jpg', J([s.hash, s.id, s.name, s.tags, s.title, c.dt, c.dd, c.dmsg, c.copy, c.bl, c.help, c.src, c.img]));
  await r.close(); r = await xr.newPage(); watch(r);
  await openReal(r, '#find=75810');
  s = await snap(r); c = await cardOr(r);
  ok('Q real data: …#find=75810 becomes …#find=75810-1 (The Upside Down, 8 figures)', s.hash === '#find=75810-1' && s.box === '75810-1' && s.id === '75810-1' && s.name === 'The Upside Down' && chrome(s, '75810-1') && c.figs.length === 8 &&
    c.figsHead === '裡面的人偶（8 款）' && c.dd[2] === '2,287', J([s.hash, s.box, s.id, s.name, s.title, c.figs.length, c.figsHead, c.dd]));
  await xr.close();

  /* ===== 16. the canonical number in the address, the box and the title; 17. another spelling of what is on screen ===== */
  useCat(); tw.hits = []; tw.body = prices; tw.mode = 'ok';
  const xcn = await mk({ hasTouch: true }); const cn = await xcn.newPage(); watch(cn);
  await openScan(cn); await cn.waitForSelector('#formFind'); await metaRead(cn);
  const spell = [['ST003', 'capitals'], ['\uff53\uff54\uff10\uff10\uff13', 'full-width letters and digits'], ['st 003', 'a space inside']];
  for (const t of spell) {
    // typed into the box, from the page of another number (st007 first: the history then ends here, and a new entry makes it one longer)
    await find(cn, 'st007');
    let before = (await snap(cn)).len;
    await find(cn, t[0]);
    s = await snap(cn);
    ok('Q canonical number: "' + t[0] + '" (' + t[1] + ') typed into the box ends at #find=st003 with st003 in the box and the title, as one history entry', s.hash === '#find=st003' && s.box === 'st003' && s.id === 'st003' && chrome(s, 'st003') && s.len === before + 1,
      J([s.hash, s.box, s.id, s.title, s.len - before]));
    // the same text as an address
    await find(cn, 'st004');
    before = (await snap(cn)).len;
    await go(cn, () => cn.evaluate(h => { location.hash = h; }, '#find=' + encodeURIComponent(t[0])));
    s = await snap(cn);
    const fwd = [s.hash, s.box, s.id, s.title, s.len - before];
    await go(cn, () => cn.goBack());
    s = await snap(cn);
    ok('Q canonical number: the address …#find=' + encodeURIComponent(t[0]) + ' is rewritten to #find=st003 in place (one entry; Back is the look-up before it)', J(fwd) === J(['#find=st003', 'st003', 'st003', '查編號 st003｜積木人偶掃描器', 1]) && s.hash === '#find=st004' && s.id === 'st004',
      J(fwd) + ' ' + J([s.hash, s.id]));
  }
  // --- the answer comes while another tab is shown
  cat.files['fig/hp-0.json'] = { colors: {}, parts: {}, figs: { hp001: fg('Harry Potter') } };
  cat.delay = 1500; cat.hits = [];
  await cn.fill('#findQ', 'hp1'); await cn.press('#findQ', 'Enter'); await hitOf(cn, 'fig/hp-0.json');
  await cn.click('.tabbar a[data-tab="collection"]'); await cn.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden);
  cat.delay = 0; await cn.waitForTimeout(1800);      // the answer has come by now, behind the 收藏 page
  const away = await snap(cn);
  await go(cn, () => cn.goBack());
  s = await snap(cn);
  ok('Q canonical number: a look-up that was answered while another tab was shown has the number in the address, the box and the title too when one comes back to it', away.title === '收藏' + TT && away.hash === '#collection' && s.name === 'Harry Potter' && s.id === 'hp001' &&
    s.hash === '#find=hp001' && s.box === 'hp001' && chrome(s, 'hp001'), J([away.title, away.hash, s.name, s.id, s.hash, s.box, s.title]));
  // --- the answer comes while the next number is already being typed
  cat.delay = 1500; cat.hits = [];
  await cn.fill('#findQ', 'sw585'); await cn.press('#findQ', 'Enter'); await hitOf(cn, 'fig/sw-2.json');
  const lineC = await cn.locator('#resHead').textContent();
  await cn.fill('#findQ', 'st00');      // the user is already typing the next number
  cat.delay = 0;
  await cn.waitForFunction(() => { const h = document.querySelector('#results .match h2'); return !!h && h.textContent === 'Clone Trooper, 501st Legion'; }, null, { timeout: 20000 });
  await cn.waitForTimeout(300);
  s = await snap(cn);
  ok('Q canonical number: a result that arrives while something else is being typed leaves the box alone; address and title still take the number', lineC === '查詢「sw585」…' && s.name === 'Clone Trooper, 501st Legion' && s.hash === '#find=sw0585' && s.box === 'st00' &&
    chrome(s, 'sw0585') && s.focus === 'INPUT#findQ', J([lineC, s.name, s.hash, s.box, s.title, s.focus]));
  // --- 17. another spelling of the number on screen: no new history entry, the box shows the number again, focus on the result heading
  const sp1 = await sameAs(cn, 'sw585', 'sw0585');
  ok('Q same number, other spelling: "sw585" + Enter while sw0585 is shown adds no history entry; the box shows sw0585 again and the result heading has focus', J(sp1) === J(['#find=sw0585', 'sw0585', 'sw0585', 0, 'H2#resHead', '查編號 sw0585｜積木人偶掃描器', 0]), J(sp1));
  const sp1b = await sameAs(cn, 'SW 0585', 'sw0585', 'button');
  ok('Q same number, other spelling: "SW 0585" + the 查詢 button while sw0585 is shown adds no history entry either, and the button keeps no focus', J(sp1b) === J(['#find=sw0585', 'sw0585', 'sw0585', 0, 'H2#resHead', '查編號 sw0585｜積木人偶掃描器', 0]), J(sp1b));
  await find(cn, '75810-1');
  const sp2 = await sameAs(cn, '75810', '75810-1', 'button');
  ok('Q same number, other spelling: "75810" + the 查詢 button while 75810-1 is shown adds no history entry; focus goes to the result heading', J(sp2) === J(['#find=75810-1', '75810-1', '75810-1', 0, 'H2#resHead', '查編號 75810-1｜積木人偶掃描器', 0]), J(sp2));
  const sp3 = await sameAs(cn, '75810-1', '75810-1');
  ok('Q same number, other spelling: the very same number again adds no history entry either', J(sp3) === J(['#find=75810-1', '75810-1', '75810-1', 0, 'H2#resHead', '查編號 75810-1｜積木人偶掃描器', 0]), J(sp3));
  let lenS = (await snap(cn)).len;
  await find(cn, 'st004');
  s = await snap(cn);
  const oneMore = s.len - lenS;
  // (a step between two entries of the same address draws nothing new: do not wait for ever when that happens, the checks will say so)
  const stepBack = async () => { await mark(cn); await cn.goBack(); await cn.waitForFunction(() => { const h = document.querySelector('#resHead'); return !!h && !h.hasAttribute('data-old') && !/^查詢「/.test(h.textContent); }, null, { timeout: 4000 }).catch(() => {}); };
  await stepBack();
  s = await snap(cn);
  ok('Q same number, other spelling: a different number adds exactly one entry, and one Back returns to the set (no doubled entries in between)', oneMore === 1 && s.hash === '#find=75810-1' && s.id === '75810-1', J([oneMore, s.hash, s.id]));
  await stepBack();
  s = await snap(cn);
  ok('Q same number, other spelling: one more Back is the figure looked up before it, sw0585', s.hash === '#find=sw0585' && s.id === 'sw0585', J([s.hash, s.id]));
  await xcn.close();

  /* ===== 18. leaving a look-up for a photo result: BigGo is not asked again, whether it had failed or answered ===== */
  useCat(); tw.hits = []; tw.body = prices; tw.mode = 'fail'; reqs = []; apiMode = 'ok'; apiDelay = 120;
  fakeItems = [item('st003', 'Will Byers', 0.87, { category: 'Stranger Things' })];
  const xb = await mk({ hasTouch: true }); const b = await xb.newPage(); watch(b);
  await openScan(b); await b.waitForSelector('#formFind');
  const askedFor = q => asked().filter(x => x === q).length;
  await scanBy(b, () => pick(b)); await b.waitForSelector('.detail #partsHead'); await settleTw(b);
  c = await card(b);
  const rowFail = c.tw, linkFail = c.twLink, nFail = askedFor('LEGO st003');
  await b.locator('.detail .slist a[href="#find=75810-1"]').scrollIntoViewIfNeeded();
  await go(b, () => b.click('.detail .slist a[href="#find=75810-1"]')); await settleTw(b);
  const nSet = askedFor('LEGO 75810');
  await go(b, () => b.goBack()); await b.waitForTimeout(700);
  s = await snap(b); c = await card(b);
  ok('Q parked: a photo result whose BigGo request had failed is not asked for again when the look-up is left with Back', nFail === 1 && nSet === 1 && rowFail === '讀不到台灣賣場的開價，可以到 BigGo 看。到 BigGo 找 ↗' && linkFail === 'https://biggo.com.tw/s/LEGO%20st003/' &&
    s.head === '最可能的結果' && s.name === 'Will Byers' && askedFor('LEGO st003') === 1 && c.tw === rowFail && c.twLink === linkFail, J([nFail, nSet, rowFail, s.head, s.name, asked(), c.tw]));
  await b.locator('.detail .slist a[href="#find=75810-1"]').scrollIntoViewIfNeeded();
  await go(b, () => b.click('.detail .slist a[href="#find=75810-1"]')); await settleTw(b);
  await go(b, () => b.click('#results .actions a[href="#scan"]')); await b.waitForTimeout(700);
  s = await snap(b); c = await card(b);
  ok('Q parked: nor when it is left with 回到剛才的掃描結果', s.head === '最可能的結果' && s.name === 'Will Byers' && askedFor('LEGO st003') === 1 && c.tw === rowFail && c.twLink === linkFail, J([s.head, s.name, asked(), c.tw]));
  // a new photo asks again; this time BigGo answers, and coming back from a look-up leaves the prices as they were
  tw.mode = 'ok';
  await mark(b); await scanBy(b, () => pick(b)); await fresh(b); await b.waitForSelector('.detail #partsHead'); await settleTw(b);
  c = await card(b);
  const rowOk = c.tw, nOk = askedFor('LEGO st003');
  await b.locator('.detail .slist a[href="#find=75810-1"]').scrollIntoViewIfNeeded();
  await go(b, () => b.click('.detail .slist a[href="#find=75810-1"]')); await settleTw(b);
  await go(b, () => b.goBack()); await b.waitForTimeout(700);
  s = await snap(b); c = await card(b);
  ok('Q parked: a new photo asks BigGo again; once it has answered, coming back from a look-up shows the same prices without asking', nOk === 2 && rowOk === 'NT$300～340台灣賣場開價・2 筆在賣，筆數少僅供參考看開價' && s.head === '最可能的結果' && s.name === 'Will Byers' &&
    askedFor('LEGO st003') === 2 && c.tw === rowOk, J([nOk, rowOk, s.head, asked(), c.tw]));
  await xb.close();

  /* ===== 19. 看完整資料與開價 in the edit window of a collection row: what was typed is saved first ===== */
  useCat(); tw.hits = []; tw.body = prices; tw.mode = 'ok';
  const xe = await mk({ hasTouch: true }); const ed = await xe.newPage(); watch(ed);
  await openScan(ed);
  const rows0 = [{ id: 'st003', type: 'fig', name: 'Will Byers', category: 'Stranger Things', qty: 1, cond: 'U', price: null, note: '', addedAt: 1700000003000, updatedAt: 1700000003000 },
    { id: 'st004', type: 'fig', name: 'Mike Wheeler', category: 'Stranger Things', qty: 2, cond: 'U', price: 120, note: 'old note', addedAt: 1700000002000, updatedAt: 1700000002000 },
    { id: 'st007', type: 'fig', name: 'Chief Jim Hopper', category: 'Stranger Things', qty: 1, cond: 'N', price: null, note: '', addedAt: 1700000001000, updatedAt: 1700000001000 }];
  await ed.evaluate(rows => localStorage.setItem('mfs.collection', JSON.stringify(rows)), rows0);
  await ed.goto(URL0 + '#collection'); await ed.reload(); await ed.waitForSelector('#colList [data-act="edit"]'); await metaRead(ed);
  const openEd = async key => { await ed.click('#colList [data-act="edit"][data-key="' + key + '"]'); await ed.waitForSelector('#dlgItem[open]'); await ed.waitForSelector('#iInfo [data-act="info-row"]'); };
  const edState = () => ed.evaluate(() => { const t = document.querySelector('#toast'), e = document.querySelector('#itemErr');
    return { hash: location.hash, len: history.length, open: document.querySelector('#dlgItem').open, toast: t.classList.contains('on') ? document.querySelector('#toastMsg').textContent : null, err: e.hidden ? null : e.textContent,
      col: localStorage.getItem('mfs.collection'), name: (document.querySelector('#results .match h2') || {}).textContent || null, note: document.querySelector('#iNote').value, view: document.querySelector('#view-collection').hidden ? 'scan' : 'collection' }; });
  const rowOf = (st, key) => (JSON.parse(st.col) || []).find(x => x.type + ':' + x.id === key) || null;
  // --- nothing edited
  let e0 = await edState();
  await openEd('fig:st003');
  const btnText = await ed.locator('#iInfo [data-act="info-row"]').textContent();
  await mark(ed); await ed.click('#iInfo [data-act="info-row"]'); await fresh(ed); await ed.waitForTimeout(300);
  let e1 = await edState();
  ok('Q edit window: 看完整資料與開價 without any edit opens the look-up and writes nothing (no toast, the stored collection is untouched)', btnText === '看完整資料與開價' && e1.hash === '#find=st003' && e1.name === 'Will Byers' && !e1.open && e1.toast === null &&
    e1.col === e0.col && e1.len === e0.len + 1, J([btnText, e1.hash, e1.name, e1.open, e1.toast, e1.col === e0.col, e1.len - e0.len]));
  await ed.goBack(); await ed.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden);
  // --- edits typed but not saved
  e0 = await edState();
  await openEd('fig:st003');
  await ed.fill('#iQty', '3'); await ed.selectOption('#iCond', 'N'); await ed.fill('#iPrice', '450'); await ed.fill('#iNote', 'kept in box 3'); await ed.fill('#iCat', 'Stranger Things 2019');
  const tEdit = Date.now();
  await mark(ed); await ed.click('#iInfo [data-act="info-row"]'); await fresh(ed);
  e1 = await edState();
  let rw = rowOf(e1, 'fig:st003');
  ok('Q edit window: with edits typed but not saved, 看完整資料與開價 saves them first (stored row has the new values, toast 已儲存), then opens the look-up', e1.hash === '#find=st003' && e1.name === 'Will Byers' && !e1.open && e1.toast === '已儲存' && !!rw && rw.qty === 3 &&
    rw.cond === 'N' && rw.price === 450 && rw.note === 'kept in box 3' && rw.category === 'Stranger Things 2019' && rw.name === 'Will Byers' && rw.addedAt === 1700000003000 && rw.updatedAt >= tEdit - 5000 && JSON.parse(e1.col).length === 3,
    J([e1.hash, e1.name, e1.open, e1.toast, rw]));
  s = await snap(ed);
  ok('Q edit window: the look-up that opens is the usual one (title, box, heading focused), and it ends with 回到收藏 because it was opened from a collection row', chrome(s, 'st003') && s.box === 'st003' && s.focus === 'H2#resHead' && s.tail === '回到收藏' && s.y === 0, J([s.title, s.box, s.focus, s.tail, s.y]));
  await ed.goBack(); await ed.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden);
  const rowShown = await ed.evaluate(() => { const b = document.querySelector('#colList [data-act="edit"][data-key="fig:st003"]'), it = b && b.closest('.item');
    return it ? { price: it.querySelector('.sub span:last-child').textContent, qty: it.querySelector('output').textContent } : null; });
  ok('Q edit window: Back shows the collection with the saved price and quantity in the row, no window open', !!rowShown && /450/.test(rowShown.price) && rowShown.qty === '3' && await ed.locator('dialog[open]').count() === 0, J(rowShown));
  // --- a field that cannot be saved: the window stays, nothing is written, nothing navigates
  e0 = await edState();
  await openEd('fig:st004');
  await ed.fill('#iNote', 'typed, then the button'); await ed.fill('#iId', '');
  await ed.click('#iInfo [data-act="info-row"]'); await ed.waitForTimeout(600);
  e1 = await edState();
  ok('Q edit window: with the number emptied the window stays open with the error; nothing is saved and nothing navigates', e1.open && e1.err === '請填編號（BrickLink 上的編號，例如 sw0001a）。' && e1.hash === '#collection' && e1.view === 'collection' && e1.len === e0.len &&
    e1.col === e0.col && e1.toast === null && e1.note === 'typed, then the button', J([e1.open, e1.err, e1.hash, e1.view, e1.len - e0.len, e1.col === e0.col, e1.toast, e1.note]));
  const backToWindow = async st => {      // the window should still be open; if it is not, get back to it so that the next checks can run
    if (st.open) return;
    if (st.hash !== '#collection') { await ed.goBack(); await ed.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden); }
    await openEd('fig:st004'); await ed.fill('#iNote', 'typed, then the button');
  };
  await backToWindow(e1);
  await ed.fill('#iId', 'st004'); await ed.fill('#iQty', '0');
  await ed.click('#iInfo [data-act="info-row"]'); await ed.waitForTimeout(600);
  e1 = await edState();
  ok('Q edit window: the same with a quantity of 0', e1.open && e1.err === '數量要是 1 到 99999 的整數。' && e1.hash === '#collection' && e1.len === e0.len && e1.col === e0.col && e1.toast === null && e1.note === 'typed, then the button',
    J([e1.open, e1.err, e1.hash, e1.len - e0.len, e1.col === e0.col, e1.toast, e1.note]));
  // put right: now it saves and goes
  await backToWindow(e1);
  await ed.fill('#iQty', '5');
  await mark(ed); await ed.click('#iInfo [data-act="info-row"]'); await fresh(ed);
  e1 = await edState(); rw = rowOf(e1, 'fig:st004');
  ok('Q edit window: once the field is put right the same button saves and opens the look-up', e1.hash === '#find=st004' && e1.name === 'Mike Wheeler' && !e1.open && e1.toast === '已儲存' && !!rw && rw.qty === 5 && rw.note === 'typed, then the button' && rw.price === 120,
    J([e1.hash, e1.name, e1.open, e1.toast, rw]));
  await ed.goBack(); await ed.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden);
  // --- an emptied name is not an error on this page (儲存 files such a row under its number): the button does what 儲存 does
  await openEd('fig:st007');
  await ed.fill('#iName', '');
  await mark(ed); await ed.click('#iInfo [data-act="info-row"]'); await fresh(ed);
  e1 = await edState(); rw = rowOf(e1, 'fig:st007');
  ok('Q edit window: an emptied name is saved the way 儲存 saves it (the number becomes the name), then the look-up opens', e1.hash === '#find=st007' && e1.name === 'Chief Jim Hopper' && !e1.open && e1.toast === '已儲存' && !!rw && rw.name === 'st007', J([e1.hash, e1.name, e1.open, e1.toast, rw]));
  await xe.close();

  /* ===== 20. files that never answer (started in section 14) ===== */
  const h1 = await hang1, h2 = await hang2, h3 = await hang3;
  const inTime = h => h.s >= 10.5 && h.s <= 15.5;      // one wait of 12 s, with room for a busy machine; two waits would be 24 s
  ok('Q data file that never answers: the page gives up after 12 s and shows the 這次沒查成功 card with 再試一次', inTime(h1) && h1.text === '這次沒查成功讀不到目錄資料，可能是網路不穩。再試一次', J(h1));
  ok('Q data file that never answers: when neither the figure file nor the set file answers, the card still comes after one wait of 12 s', inTime(h2) && h2.text === '這次沒查成功讀不到目錄資料，可能是網路不穩。再試一次', J(h2));
  ok('Q data file that never answers: a look-up opened by its address while data/meta.json never answers gets the card after one wait of 12 s', inTime(h3) && /^這次沒查成功讀不到目錄檔（data\/meta\.json）/.test(h3.text) && /再試一次$/.test(h3.text), J(h3));
  // the figure file answers now: 再試一次 finds the number
  for (const rt of heldRoutes) { try { await rt.abort(); } catch (e) {} }
  heldRoutes.length = 0;
  await xh1.unroute('**/data/fig/**');
  await follow(hg1, '#results [data-act="find-retry"]');
  s = await snap(hg1);
  ok('Q data file that never answers: 再試一次 finds the number once the file answers', s.name === 'Will Byers' && s.hash === '#find=st003' && chrome(s, 'st003') && s.focus === 'H2#resHead', J([s.name, s.hash, s.title, s.focus]));
  await xh1.close(); await xh2.close(); await xh3.close();

  /* ===== 21 to 29. what the second batch of fixes changed. Each part opens its own pages; a part that cannot run to its end says so and the next one starts ===== */
  {
  const fgq = (name, more) => Object.assign({ rb: 'fig-000001', name: name, year: 2020, theme: 'Near', nsets: 0, parts: [], sets: [] }, more || {});
  const bxq = (name, more) => Object.assign({ name: name, np: 10, theme: 'Near', year: 1979, figs: [] }, more || {});
  const opened = [], QONLY = process.env.QONLY ? new RegExp(process.env.QONLY) : null;      // QONLY=<regular expression> runs only the parts whose name matches
  const part = async (name, fn) => {
    if (QONLY && !QONLY.test(name)) return;
    try { await fn(); } catch (e) { ok('Q [' + name + '] every step of this part could run', false, String((e && e.message) || e).split('\n')[0].slice(0, 300)); }
    while (opened.length) { try { await opened.pop().close(); } catch (e) {} }
    cat.delay = 0; cat.metaDelay = 0; apiDelay = 120; apiMode = 'ok'; tw.mode = 'ok'; tw.delay = 0;
  };
  const ctxOf = async opts => { const x = await mk(opts); opened.push(x); return x; };
  // a look-up opened by its address (nothing is typed, so the page has not seen that spelling); the pause lets the tap guard of the page change run out
  const byAddress = async (pg, id) => { await go(pg, () => pg.evaluate(h => { location.hash = h; }, '#find=' + encodeURIComponent(id))); await pg.waitForTimeout(450); };
  const openAt = async (pg, hash) => { await pg.goto(URL0 + hash); await fresh(pg); await pg.waitForTimeout(450); };
  // type a number while a typed result is on screen and send it; what the page shows once it has settled (longer than the 0.3 s the page allows itself for the comparison)
  const again = async (pg, text, how) => {
    const before = await snap(pg);
    await pg.fill('#findQ', text);
    if (how === 'button') await pg.click('#formFind [type="submit"]'); else await pg.press('#findQ', 'Enter');
    await pg.waitForTimeout(700);
    await pg.waitForFunction(() => { const h = document.querySelector('#resHead'); return !!h && !/^查詢「/.test(h.textContent); }, null, { timeout: 15000 }).catch(() => {});
    await pg.waitForTimeout(200);
    const after = await snap(pg);
    return { hash: after.hash, box: after.box, head: after.head, card: after.id ? after.id + ' ' + after.name : null, added: after.len - before.len, focus: after.focus, title: after.title, moved: after.y - before.y };
  };
  const stayAt = (id, name) => ({ hash: '#find=' + id, box: id, head: '編號查詢的結果', card: id + ' ' + name, added: 0, focus: 'H2#resHead', title: findTitle(id), moved: 0 });
  const listed = pg => pg.evaluate(() => Array.from(document.querySelectorAll('#results .card ul.slist a .mono')).map(e => e.textContent).join());

  /* ===== 21. a typed result is on screen and a number is typed again ===== */
  await part('typing again', async () => {
    useCat(); tw.hits = []; tw.body = prices; tw.mode = 'ok'; reqs = [];
    cat.files['fig/hp-0.json'] = { colors: {}, parts: {}, figs: { hp010a: fgq('Harry, First Version'), hp011: fgq('Another number') } };
    cat.files['fig/nr-0.json'] = { colors: {}, parts: {}, figs: { nr001a: fgq('Near A'), nr001b: fgq('Near B'), nr002: fgq('Two, Plain'), nr002a: fgq('Two, With Cape') } };
    cat.files['set/n-0.json'] = { sets: { '9-2': bxq('Only Nine'), '8-2': bxq('Eight, Second'), '8-3': bxq('Eight, Third') } };
    cat.files['set/n-35.json'] = { sets: { '8804-10': sailor, '8803-1': bxq('Series 3 Bag') } };
    const xg = await ctxOf(); const g = await xg.newPage(); watch(g);
    await openScan(g); await g.waitForSelector('#formFind'); await metaRead(g);
    // every file the comparisons below need is read first, through look-ups of other numbers, so that the page has them in hand and none of these checks depends on how fast a file comes
    cat.hits = [];
    await find(g, 'hp999'); await find(g, '99001'); await find(g, '8803'); await find(g, 'nr999');
    const pre = files().slice().sort().join();
    // --- the number without its ending, when only one such number exists (gb012 -> gb012a); never typed on this page
    await byAddress(g, 'hp010a'); cat.hits = [];
    const st1 = await again(g, '\uff28\uff30\uff10\uff11\uff10');
    ok('Q typing again: hp010a is on screen (opened by its address) and "ＨＰ０１０" (the number without its ending, in full-width capitals) is typed: no history entry is added, the card stays and the box shows hp010a again',
      pre === 'fig/_-0.json,fig/hp-3.json,fig/nr-3.json,set/a-hp.json,set/a-nr.json,set/n-35.json,set/n-396.json' && J(st1) === J(stayAt('hp010a', 'Harry, First Version')) && files().length === 0, J([pre, st1, files()]));
    const st2 = await again(g, 'hp10', 'button');
    ok('Q typing again: the same with the short spelling "hp10" and the 查詢 button', J(st2) === J(stayAt('hp010a', 'Harry, First Version')), J(st2));
    const st3 = await again(g, ' HP010 ');
    ok('Q typing again: and once more with "HP010", a spelling the page has seen by now', J(st3) === J(stayAt('hp010a', 'Harry, First Version')), J(st3));
    // --- a set's number without its ending
    await byAddress(g, '9-2');
    const st4 = await again(g, '9');
    ok('Q typing again: 9-2 is on screen and "9" is typed (no other set is 9-something): no history entry, the box shows 9-2 again', J(st4) === J(stayAt('9-2', 'Only Nine')), J(st4));
    // --- a set's Rebrickable number while its BrickLink number is shown
    await byAddress(g, 'col04-10');
    const st5 = await again(g, '8804-10');
    ok('Q typing again: col04-10 is on screen and its Rebrickable number "8804-10" is typed: no history entry, the card stays and the box shows col04-10 again', J(st5) === J(stayAt('col04-10', 'Sailor')), J(st5));
    const st6 = await again(g, '\uff18\uff18\uff10\uff14\uff0d\uff11\uff10', 'button');
    ok('Q typing again: the same with "８８０４－１０" in full-width characters and the 查詢 button', J(st6) === J(stayAt('col04-10', 'Sailor')), J(st6));
    // --- a number that only looks like the one on screen is looked up as usual
    await byAddress(g, '8-3');
    const nv1 = await again(g, '8'), nv1List = await listed(g);
    ok('Q typing again: 8-3 is on screen and "8" is typed, which is not one set (8-2 and 8-3 exist): it is looked up as usual, as one new history entry with the list of both',
      J(nv1) === J({ hash: '#find=8', box: '8', head: '目錄裡找不到「8」', card: null, added: 1, focus: 'H2#resHead', title: findTitle('8'), moved: 0 }) && nv1List === '8-2,8-3', J([nv1, nv1List]));
    await byAddress(g, 'nr001a');
    const nv2 = await again(g, 'nr001', 'button'), nv2List = await listed(g);
    ok('Q typing again: nr001a is on screen and "nr001" is typed, which is not one figure (nr001a and nr001b exist): looked up as usual, one new history entry',
      J(nv2) === J({ hash: '#find=nr001', box: 'nr001', head: '目錄裡找不到「nr001」', card: null, added: 1, focus: 'H2#resHead', title: findTitle('nr001'), moved: 0 }) && nv2List === 'nr001a,nr001b', J([nv2, nv2List]));

    await byAddress(g, 'nr002a');
    const nv3 = await again(g, 'nr002');
    ok('Q typing again: nr002a is on screen and "nr002" is typed, which is a figure of its own: that figure opens, as one new history entry',
      J(nv3) === J({ hash: '#find=nr002', box: 'nr002', head: '編號查詢的結果', card: 'nr002 Two, Plain', added: 1, focus: 'H2#resHead', title: findTitle('nr002'), moved: 0 }), J(nv3));

    // --- the file needed for the comparison is 3 s late: after 0.3 s the look-up goes ahead as usual
    const g2 = await xg.newPage(); watch(g2);
    await openAt(g2, '#find=col04-10');
    await g2.evaluate(() => { window.__t = {}; document.addEventListener('submit', () => { window.__t.submit = performance.now(); }, true);
      window.addEventListener('hashchange', () => { if (window.__t.nav !== undefined) return; const h = document.querySelector('#resHead');      // added after the page's own listener: runs right after route()
        window.__t.nav = performance.now(); window.__t.line = h ? h.textContent : null; window.__t.hash = location.hash; window.__t.card = !!document.querySelector('#results article.match'); }); });
    const lenL = (await snap(g2)).len; cat.hits = []; cat.delay = 3000;
    await g2.fill('#findQ', '8804-10'); await g2.press('#findQ', 'Enter');
    await g2.waitForFunction(() => window.__t.nav !== undefined, null, { timeout: 2900 }).catch(() => {});
    cat.delay = 0;
    await g2.waitForFunction(() => { const h = document.querySelector('#resHead'); return !!h && !/^查詢「/.test(h.textContent) && !!document.querySelector('#results .match h2') && performance.now() - window.__t.submit > 3500; }, null, { timeout: 15000 }).catch(() => {});
    await g2.waitForTimeout(200);
    const late = await g2.evaluate(() => ({ gap: window.__t.nav === undefined ? -1 : Math.round(window.__t.nav - window.__t.submit), line: window.__t.line || null, hash: window.__t.hash || null, card: window.__t.card }));
    let s = await snap(g2);
    ok('Q typing again: when the file needed for the comparison is 3 s late, the look-up goes ahead by itself after 0.3 s (address #find=8804-10, the line 查詢「8804-10」… in place of the card)',
      late.gap >= 280 && late.gap < 2500 && late.line === '查詢「8804-10」…' && late.hash === '#find=8804-10' && late.card === false, J(late));
    ok('Q typing again: … and ends as any look-up of that number: col04-10 in the address, the box and the title, one history entry added, the late file asked for once',
      s.hash === '#find=col04-10' && s.box === 'col04-10' && s.id === 'col04-10' && s.name === 'Sailor' && chrome(s, 'col04-10') && s.len === lenL + 1 && J(files()) === J(['set/n-35.json']), J([s.hash, s.box, s.id, s.name, s.title, s.len - lenL, files()]));

    // --- the user taps another tab during those 0.3 s: nothing pulls them back (the tap comes 0.05 s after the submit, timed inside the page)
    const g3 = await xg.newPage(); watch(g3);
    await openAt(g3, '#find=col04-10');
    const lenT = (await snap(g3)).len; cat.hits = []; cat.delay = 3000;
    await g3.evaluate(() => { const box = document.querySelector('#findQ'); box.focus(); box.value = '8804-10'; document.querySelector('#formFind [type="submit"]').click();
      setTimeout(() => document.querySelector('.tabbar a[data-tab="collection"]').click(), 50); });
    await g3.waitForTimeout(3900);
    cat.delay = 0;
    s = await snap(g3);
    const tabStay = [s.hash, s.cur, s.scanView, s.title, s.len - lenT, files().join()];
    await g3.goBack(); await g3.waitForFunction(() => /^#find=/.test(location.hash) && !document.querySelector('#view-scan').hidden, null, { timeout: 8000 }).catch(() => {}); await g3.waitForTimeout(400);
    s = await snap(g3);
    ok('Q typing again: a tap on the 收藏 tab during those 0.3 s is not undone: 3 s later the 收藏 page is still shown (one history entry, for the tab); Back returns to the card of col04-10',
      J(tabStay) === J(['#collection', 'collection=page', false, '收藏' + TT, 1, 'set/n-35.json']) && s.hash === '#find=col04-10' && s.name === 'Sailor' && s.box === 'col04-10' && chrome(s, 'col04-10'), J([tabStay, s.hash, s.name, s.box, s.title]));

    // --- the user presses Back during those 0.3 s
    const g4 = await xg.newPage(); watch(g4);
    await openAt(g4, '#find=st003'); await find(g4, 'col04-10'); await g4.waitForTimeout(450);
    const lenB = (await snap(g4)).len; cat.hits = []; cat.delay = 3000;
    await g4.evaluate(() => { const box = document.querySelector('#findQ'); box.focus(); box.value = '8804-10'; document.querySelector('#formFind [type="submit"]').click();
      setTimeout(() => history.back(), 50); });
    await g4.waitForTimeout(3900);
    cat.delay = 0;
    s = await snap(g4);
    const backStay = [s.hash, s.name, s.box, chrome(s, 'st003'), s.len - lenB, files().join()];
    await mark(g4); await g4.goForward(); await fresh(g4).catch(() => {});
    s = await snap(g4);
    ok('Q typing again: Back pressed during those 0.3 s is not undone either: 3 s later the look-up before it (st003) is still shown, no entry was added; Forward is col04-10',
      J(backStay) === J(['#find=st003', 'Will Byers', 'st003', true, 0, 'set/n-35.json']) && s.hash === '#find=col04-10' && s.name === 'Sailor' && s.box === 'col04-10', J([backStay, s.hash, s.name, s.box]));
  });

  /* ===== 22. BigGo fails, or answers for one of two spellings only, for a typed look-up: not asked again for two minutes ===== */
  await part('BigGo not asked again', async () => {
    useCat(); tw.hits = []; tw.mode = 'ok'; tw.delay = 0;
    let altDown = true;      // the old three-digit spelling (LEGO sw585) is answered with an error while this is set
    tw.body = u => { const q = qOf(u), list = q === 'LEGO sw0585' ? [twRow('LEGO 樂高 sw0585 Clone Trooper 501st 全新', 250)] : q === 'LEGO sw585' ? [twRow('LEGO sw585 複製人士兵 二手', 180)] : null;
      return list ? { result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list } : prices(u); };
    const xt = await ctxOf();
    await xt.route(u => u.hostname === 'api.biggo.com' && decodeURIComponent(u.pathname).indexOf('/search/LEGO sw585/') >= 0, route => { if (!altDown) return route.fallback();
      tw.hits.push({ url: route.request().url(), method: route.request().method(), headers: route.request().headers() }); return route.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, body: 'x' }); });
    const t = await xt.newPage(); watch(t);
    await t.clock.install();      // the page reads performance.now(): Playwright's clock lets it run and can move it forward
    await openScan(t); await t.waitForSelector('#formFind'); await metaRead(t);
    const nAsked = q => asked().filter(x => x === q).length;
    const nowIn = pg => pg.evaluate(() => performance.now());
    const moveTo = async (pg, at) => { const d = Math.round(at - await nowIn(pg)); if (d > 0) await pg.clock.fastForward(d); };
    const setTwQ = async (pg, on) => { await pg.click('[data-act="settings"]'); await pg.waitForSelector('#dlgSettings[open]'); await pg.waitForTimeout(450); if (on) await pg.locator('#sTw').check(); else await pg.locator('#sTw').uncheck(); await pg.click('#formSettings [type="submit"]'); await pg.waitForTimeout(450); };
    // one step Back and one Forward: the look-up is drawn as a new card each time
    const backForth = async pg => { await go(pg, () => pg.goBack()); await go(pg, () => pg.goForward()); await pg.waitForTimeout(300);
      await pg.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 6000 }).catch(() => {}); await pg.waitForTimeout(300); return (await card(pg)).tw; };
    const FAILROW = '讀不到台灣賣場的開價，可以到 BigGo 看。到 BigGo 找 ↗';
    await find(t, 'st007'); await settleTw(t);      // something to go Back to; BigGo answers this one
    tw.mode = 'fail';
    await find(t, 'st003'); await settleTw(t); await t.waitForTimeout(200);
    const tF = await nowIn(t);
    let c = await card(t), s;
    const row0 = c.tw, link0 = c.twLink, n0 = nAsked('LEGO st003');
    const rows = []; for (let i = 0; i < 3; i++) rows.push(await backForth(t));
    s = await snap(t);
    ok('Q BigGo failed for a typed look-up: Back and Forward three times send no further request; the row says 讀不到台灣賣場的開價，可以到 BigGo 看 each time, with the search link',
      n0 === 1 && row0 === FAILROW && link0 === 'https://biggo.com.tw/s/LEGO%20st003/' && J(rows) === J([FAILROW, FAILROW, FAILROW]) && nAsked('LEGO st003') === 1 && nAsked('LEGO st007') === 1 && s.hash === '#find=st003' && s.name === 'Will Byers',
      J([n0, row0, link0, rows, asked(), s.hash, s.name]));
    await moveTo(t, tF + 100000);
    const row100 = await backForth(t), n100 = nAsked('LEGO st003'), at100 = Math.round((await nowIn(t) - tF) / 1000);
    await moveTo(t, tF + 121000);
    const row121 = await backForth(t), n121 = nAsked('LEGO st003');
    const rowNext = await backForth(t), nNext = nAsked('LEGO st003');
    ok('Q BigGo failed for a typed look-up: 100 s later (page clock) a new visit still asks nothing; after 2 minutes a new visit asks once, and that failure again holds for the visits that follow',
      row100 === FAILROW && n100 === 1 && at100 >= 100 && at100 < 119 && n121 === 2 && row121 === FAILROW && nNext === 2 && rowNext === FAILROW, J([row100, n100, at100, n121, row121, nNext, rowNext]));
    tw.mode = 'ok';
    await setTwQ(t, false); const nOff = nAsked('LEGO st003'), rowOff = (await card(t)).tw;
    await setTwQ(t, true); await settleTw(t); await t.waitForTimeout(200);
    c = await card(t);
    const nOn = nAsked('LEGO st003'), rowOn = c.tw, rowAfterOn = await backForth(t);
    ok('Q BigGo failed for a typed look-up: switching the price setting off and on asks again at once, without the two-minute wait; the prices show and stay without further requests',
      nOff === 2 && rowOff === null && nOn === 3 && rowOn === 'NT$300～340台灣賣場開價・2 筆在賣，筆數少僅供參考看開價' && rowAfterOn === rowOn && nAsked('LEGO st003') === 3, J([nOff, rowOff, nOn, rowOn, rowAfterOn, asked()]));
    // --- an answer for one of the two spellings only
    const ONE = 'NT$250台灣賣場開價・只找到 1 筆在賣，不能當行情看開價', TWO = 'NT$180～250台灣賣場開價・2 筆在賣，筆數少僅供參考看開價', both = 'LEGO sw0585,LEGO sw585';
    tw.hits = [];
    await find(t, 'sw585'); await settleTw(t); await t.waitForTimeout(200);
    c = await card(t);
    const rowP = c.tw, askedP = asked().join();
    const rowsP = []; for (let i = 0; i < 3; i++) rowsP.push(await backForth(t));
    s = await snap(t);
    ok('Q BigGo answered for one of two spellings (sw0585 yes, sw585 no): the price found shows; Back and Forward three times ask neither spelling again',
      askedP === both && rowP === ONE && J(rowsP) === J([ONE, ONE, ONE]) && asked().join() === both && s.hash === '#find=sw0585' && s.name === 'Clone Trooper, 501st Legion', J([askedP, rowP, rowsP, asked(), s.hash, s.name]));
    await setTwQ(t, false); await setTwQ(t, true); await settleTw(t); await t.waitForTimeout(200);
    const tP = await nowIn(t);
    const askedOn = asked().join(), rowOnP = (await card(t)).tw, rowOnP2 = await backForth(t), askedOn2 = asked().join();
    ok('Q BigGo answered for one of two spellings: switching the price setting off and on asks both spellings again at once; the visits that follow ask nothing',
      askedOn === both + ',' + both && rowOnP === ONE && rowOnP2 === ONE && askedOn2 === askedOn, J([askedOn, rowOnP, rowOnP2, askedOn2]));
    await moveTo(t, tP + 100000);
    const rowP100 = await backForth(t), askedP100 = asked().join();
    altDown = false;
    await moveTo(t, tP + 121000);
    const rowP121 = await backForth(t), askedP121 = asked().join(), rowPNext = await backForth(t), askedPNext = asked().join();
    ok('Q BigGo answered for one of two spellings: 100 s later a new visit asks nothing; after 2 minutes it asks both spellings again, and with both answered the range covers both and nothing more is asked',
      rowP100 === ONE && askedP100 === askedOn && askedP121 === askedOn + ',' + both && rowP121 === TWO && rowPNext === TWO && askedPNext === askedP121, J([rowP100, askedP100, askedP121, rowP121, rowPNext, askedPNext]));
  });

  /* ===== 23. the automatic scroll to a scan result: not while the cursor is in the number box; made up for when the result came while another tab was shown ===== */
  await part('scroll to the result', async () => {
    useCat(); tw.hits = []; tw.body = prices; tw.mode = 'ok'; reqs = []; apiMode = 'ok'; apiDelay = 120;
    fakeItems = [item('st003', 'Will Byers', 0.87, { category: 'Stranger Things' })];
    const xv = await ctxOf(); const v = await xv.newPage(); watch(v);
    await openScan(v); await v.waitForSelector('#formFind'); await metaRead(v);
    // a photo much taller than wide: it pushes the result below the middle of the screen
    const tall = Buffer.from((await v.evaluate(() => { const k = document.createElement('canvas'); k.width = 900; k.height = 1600; const g = k.getContext('2d'); g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 900, 1600); g.fillStyle = '#c33'; g.fillRect(270, 480, 360, 640);
      return k.toDataURL('image/png'); })).split(',')[1], 'base64');
    const pickTall = pg => pg.setInputFiles('#file', { name: 'tall.png', mimeType: 'image/png', buffer: tall });
    const sent = async (pg, n) => { const t0 = Date.now(); while (reqs.length === n && Date.now() - t0 < 8000) await pg.waitForTimeout(30); };
    const answered = async pg => { await pg.waitForSelector('#results article.match', { state: 'attached', timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(300); };
    const where = pg => pg.evaluate(() => { const top = q => { const e = document.querySelector(q); return e && e.getClientRects().length ? Math.round(e.getBoundingClientRect().top) : null; }, a = document.activeElement;
      return { y: Math.round(window.scrollY), modes: top('.modes'), card: top('#results .match'), fold: Math.round(document.querySelector('.tabbar').getBoundingClientRect().top * 0.55), head: (document.querySelector('#resHead') || {}).textContent || null,
        focus: a ? a.tagName + (a.id ? '#' + a.id : '') : 'none', box: document.querySelector('#findQ').value, hash: location.hash }; });
    // nothing focused: the page scrolls to the result (this is what the two cases below are compared with)
    await scanBy(v, () => pickTall(v)); await v.waitForTimeout(600);
    const w0 = await where(v);
    // --- the cursor is in the number box when the answer comes
    await v.evaluate(() => window.scrollTo(0, 0));
    apiDelay = 2500; let nReq = reqs.length;
    await pickTall(v); await sent(v, nReq);
    await v.focus('#findQ'); await v.keyboard.type('st0');
    const wTyping = await where(v);
    await idle(v); await answered(v); await v.waitForTimeout(400);
    const w1 = await where(v);
    ok('Q scroll to the result: a tall photo scanned with nothing focused scrolls the page until the row of types is at the top; with the cursor in the number box the same answer scrolls nothing: the box keeps its place, its text and the cursor, the result is below',
      w0.y > 100 && w0.modes === 8 && wTyping.head === null && wTyping.focus === 'INPUT#findQ' && w1.y === 0 && w1.focus === 'INPUT#findQ' && w1.box === 'st0' && w1.head === '最可能的結果' && w1.card > w1.fold, J([w0, wTyping, w1]));
    // --- the answer comes while the 收藏 tab is shown; back by the 掃描 tab
    await v.fill('#findQ', ''); await v.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0); });
    apiDelay = 1500; nReq = reqs.length;
    await pickTall(v); await sent(v, nReq);
    await v.fastClick('.tabbar a[data-tab="collection"]'); await v.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden);
    const wGone = await where(v);
    await answered(v);
    await v.click('.tabbar a[data-tab="scan"]'); await v.waitForFunction(() => location.hash === '#scan' && !document.querySelector('#view-scan').hidden); await v.waitForTimeout(500);
    const w2 = await where(v);
    ok('Q scroll to the result: a result that arrived while the 收藏 tab was shown is scrolled to on return to the 掃描 tab, to the same place as after a scan that was watched',
      wGone.hash === '#collection' && wGone.head === null && w2.hash === '#scan' && w2.head === '最可能的結果' && w2.y === w0.y && w2.modes === 8, J([wGone, w2, w0.y]));
    // --- the same, but the page was left at a place of its own and is returned to with Back: that place wins.
    // (the type is changed, which reads the photo again and keeps the height of the result area meanwhile, so the page can be scrolled while the answer is on its way)
    apiDelay = 1500; nReq = reqs.length;
    await v.click('.modes label.chip:has(input[value="fig"])'); await sent(v, nReq);
    await v.evaluate(() => window.scrollTo(0, 100)); await v.waitForTimeout(100);
    const yLeft = await v.evaluate(() => Math.round(window.scrollY));
    await v.fastClick('.tabbar a[data-tab="collection"]'); await v.waitForFunction(() => location.hash === '#collection' && !document.querySelector('#view-collection').hidden);
    const goneHead = (await where(v)).head;
    await answered(v);
    await v.goBack(); await v.waitForFunction(() => location.hash === '#scan' && !document.querySelector('#view-scan').hidden); await v.waitForTimeout(500);
    const w3 = await where(v);
    ok('Q scroll to the result: when one returns with Back to a page that was left scrolled to another place, that saved place wins over the scroll to the result',
      yLeft === 100 && goneHead === null && w3.hash === '#scan' && w3.head === '最可能的結果' && Math.abs(w3.y - 100) <= 3 && w3.card > w3.fold && reqs.length === nReq + 1, J([yLeft, goneHead, w3, reqs.length - nReq]));
  });

  /* ===== 24. the list of numbers that differ at the end only: name and year on each row, the line about those not listed ===== */
  await part('near numbers', async () => {
    useCat(); tw.hits = []; reqs = [];
    const EVIL = '<img src=x onerror=window.__x=7><b>Bold</b> & "B"', LONG = 'A Name That Goes On And On, With Cape, Printed Arms, Dual Sided Head And A Rather Long Description Of The Torso';
    const nrq = {};
    'nmklbajcdefghi'.split('').forEach(ch => { nrq['nr001' + ch] = fgq('Near ' + ch.toUpperCase()); });      // fourteen, written in no particular order
    nrq.nr001a = fgq('Near A', { year: 2019 }); nrq.nr001b = fgq(EVIL); nrq.nr001c = fgq(''); nrq.nr001d = fgq('Near D', { year: 0 }); nrq.nr001e = fgq('', { year: 0 }); nrq.nr001f = fgq(LONG);
    cat.files['fig/nr-0.json'] = { colors: {}, parts: {}, figs: nrq };
    const exq = {}, thq = {};
    'lkjihgfedcba'.split('').forEach(ch => { exq['ex001' + ch] = fgq('Exactly ' + ch.toUpperCase()); });      // exactly twelve
    'abcdefghijklm'.split('').forEach(ch => { thq['th001' + ch] = fgq('Thirteen ' + ch.toUpperCase()); });    // thirteen
    cat.files['fig/ex-0.json'] = { colors: {}, parts: {}, figs: exq }; cat.files['fig/th-0.json'] = { colors: {}, parts: {}, figs: thq };
    cat.files['set/n-0.json'] = { sets: { '6-10': bxq('Six, Tenth', { year: 1981 }), '6-2': bxq('Six, Second'), '6-3': bxq('Six, Third', { year: 0 }) } };
    const xq = await ctxOf(); const q = await xq.newPage(); watch(q);
    const qnet = []; q.on('request', r => { if (!/^(data|blob):/.test(r.url())) qnet.push(r.url()); });
    await openScan(q); await q.waitForSelector('#formFind'); await metaRead(q);
    const rowsOf = pg => pg.evaluate(() => {
      const k = document.querySelector('#results .card'); if (!k) return null;
      const lis = Array.from(k.querySelectorAll('ul.slist > li'));
      return { head: document.querySelector('#resHead').textContent, rows: lis.map(li => li.textContent),
        // one link per row, over the whole row, to the look-up of that number; the number alone is in span.mono; nothing else is an element
        shape: lis.every(li => { const a = li.firstElementChild, m = a && a.firstElementChild; return li.children.length === 1 && !!a && a.tagName === 'A' && a.className === 'sl' && !a.target && a.textContent === li.textContent && a.querySelectorAll('*').length === 1 &&
          !!m && m.tagName === 'SPAN' && m.className === 'mono' && a.firstChild === m && a.getAttribute('href') === '#find=' + m.textContent; }),
        more: Array.from(k.querySelectorAll('p.help')).map(e => e.textContent), bad: document.querySelectorAll('#results img, #results script, #results b, #results [onerror]').length, x: typeof window.__x,
        minH: lis.length ? Math.min.apply(null, lis.map(li => Math.round(li.firstElementChild.getBoundingClientRect().height))) : 0, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    const SP = '\u3000';
    qnet.length = 0; cat.hits = [];
    await find(q, 'nr001'); await q.waitForTimeout(300);
    const n14 = await rowsOf(q), n14files = files().slice(), n14net = qnet.slice();
    const want14 = ['nr001a' + SP + 'Near A（2019）', 'nr001b' + SP + EVIL + '（2020）', 'nr001c（2020）', 'nr001d' + SP + 'Near D', 'nr001e', 'nr001f' + SP + LONG + '（2020）'].concat('ghijkl'.split('').map(ch => 'nr001' + ch + SP + 'Near ' + ch.toUpperCase() + '（2020）'));
    ok('Q near numbers: each row shows the number, then the name and the year in brackets (what is not on file is left out); the number is in span.mono and the whole row is one link to that look-up',
      !!n14 && n14.head === '目錄裡找不到「nr001」' && J(n14.rows) === J(want14) && n14.shape && n14.minH >= 44 && n14.over <= 0, J(n14));
    ok('Q near numbers: fourteen figures match: twelve rows and the line 另外還有 2 款沒有列出，把編號打完整再查。', !!n14 && n14.rows.length === 12 && J(n14.more) === J(['另外還有 2 款沒有列出，把編號打完整再查。']), J(n14 && [n14.rows.length, n14.more]));
    ok('Q near numbers: a name with markup in it is shown as text: no element is made of it and nothing runs', !!n14 && n14.rows[1] === 'nr001b' + SP + EVIL + '（2020）' && n14.bad === 0 && n14.x === 'undefined' && n14.shape, J(n14 && [n14.rows[1], n14.bad, n14.x, n14.shape]));
    ok('Q near numbers: the names and years needed no request of their own: the look-up asked for the figure file and the set file, once each, and nothing else',
      J(n14files) === J(['fig/nr-0.json', 'set/a-nr.json']) && J(n14net) === J([URL0 + 'data/fig/nr-0.json', URL0 + 'data/set/a-nr.json']), J([n14files, n14net]));
    await q.setViewportSize({ width: 320, height: 568 }); await q.waitForTimeout(200);
    const n14s = await rowsOf(q);
    ok('Q near numbers: at 320 px the rows with long names wrap inside the card (no sideways overflow), each still 44 px tall or more', !!n14s && n14s.rows.length === 12 && n14s.over <= 0 && n14s.minH >= 44, J(n14s && [n14s.rows.length, n14s.over, n14s.minH]));
    await q.setViewportSize({ width: 390, height: 844 });
    await find(q, 'ex001'); const n12 = await rowsOf(q);
    ok('Q near numbers: exactly twelve match: twelve rows in the order of their letters (the file has them backwards) and no line about others',
      !!n12 && J(n12.rows) === J('abcdefghijkl'.split('').map(ch => 'ex001' + ch + SP + 'Exactly ' + ch.toUpperCase() + '（2020）')) && n12.more.length === 0 && n12.shape, J(n12));
    await find(q, 'th001'); const n13 = await rowsOf(q);
    ok('Q near numbers: thirteen match: twelve rows (a to l) and the line 另外還有 1 款沒有列出，把編號打完整再查。',
      !!n13 && J(n13.rows) === J('abcdefghijkl'.split('').map(ch => 'th001' + ch + SP + 'Thirteen ' + ch.toUpperCase() + '（2020）')) && J(n13.more) === J(['另外還有 1 款沒有列出，把編號打完整再查。']), J(n13 && [n13.rows, n13.more]));
    await find(q, '6'); const n6 = await rowsOf(q);
    ok('Q near numbers: sets are listed in the order of their numbers (6-2, 6-3, 6-10), with name and year like the figures',
      !!n6 && n6.head === '目錄裡找不到「6」' && J(n6.rows) === J(['6-2' + SP + 'Six, Second（1979）', '6-3' + SP + 'Six, Third', '6-10' + SP + 'Six, Tenth（1981）']) && n6.more.length === 0 && n6.shape, J(n6));
  });

  /* ===== 25. the pill 關閉相機 inside the live picture ===== */
  for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }]) {
    const tag = vp.width + 'x' + vp.height;
    await part('camera pill ' + tag, async () => {
      useCat(); tw.hits = []; tw.body = prices; reqs = [];
      const xp = await ctxOf({ viewport: vp, hasTouch: true }); const cp = await xp.newPage(); watch(cp);      // a touch screen: the pill is tapped with a finger
      await openScan(cp); await cp.waitForSelector('#formFind'); await metaRead(cp);
      const pillIdle = await cp.evaluate(() => { const b = document.querySelector('[data-act="cam-stop"]'); return b ? b.getClientRects().length : -1; });
      const live = async () => { await cp.click('.stage-idle [data-act="cam-start"]'); await cp.waitForSelector('#stage[data-state="live"]', { timeout: 15000 }); await cp.waitForTimeout(450);
        await cp.evaluate(() => { window.__tracks = document.querySelector('#video').srcObject.getTracks(); }); };
      const pill = () => cp.evaluate(() => {
        const R = e => e.getBoundingClientRect(), vis = e => e.getClientRects().length > 0, b = document.querySelector('[data-act="cam-stop"]');
        if (!b || !vis(b)) return null;
        const r = R(b), v = R(document.querySelector('#video')), hit = (p, o) => p.left < o.right && o.left < p.right && p.top < o.bottom && o.top < p.bottom;
        const others = Array.from(document.querySelectorAll('button, a[href], input, select, textarea, label')).filter(e => e !== b && vis(e));
        const at = (x, y) => document.elementFromPoint(x, y) === b;
        return { text: b.textContent, tag: b.tagName, type: b.type, cls: b.className, w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2),
          inside: r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom, inView: r.top >= 0 && r.bottom <= document.querySelector('.tabbar').getBoundingClientRect().top,
          // the middle and the four ends of the pill (its corners are rounded off) all reach it: nothing lies over it
          onTop: at(r.left + r.width / 2, r.top + r.height / 2) && at(r.left + 5, r.top + r.height / 2) && at(r.right - 5, r.top + r.height / 2) && at(r.left + r.width / 2, r.top + 3) && at(r.left + r.width / 2, r.bottom - 3),
          over: others.filter(e => hit(r, R(e))).map(e => (e.textContent || e.getAttribute('aria-label') || e.id).trim()), others: others.length, hint: hit(r, R(document.querySelector('.guide span'))) };
      });
      const camNow = () => cp.evaluate(() => { const a = document.activeElement, on = q => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0; };
        return { state: document.querySelector('#stage').dataset.state, tracks: (window.__tracks || []).map(t => t.readyState).join(), src: document.querySelector('#video').srcObject === null, form: on('#formFind'), bar: on('#liveBar'), pill: on('[data-act="cam-stop"]'),
          focus: a ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + ']' : '') : 'none', inBox: a === document.querySelector('#findQ'), box: document.querySelector('#findQ').value, hash: location.hash,
          dialogs: document.querySelectorAll('dialog[open]').length }; });
      const tapPill = async (at, twice) => { await cp.touchscreen.tap(at.x, at.y); if (twice) await cp.touchscreen.tap(at.x, at.y);
        await cp.waitForFunction(() => document.querySelector('#stage').dataset.state !== 'live', null, { timeout: 5000 }).catch(() => {}); await cp.waitForTimeout(800); };
      await live();
      const g = await pill(), a0 = await camNow();
      ok('Q camera pill ' + tag + ': not shown before the camera is opened; with the camera live it is a button 關閉相機 inside the picture, 44x44 or more, above the tab bar, on top of the picture and overlapping no other control or the hint line',
        pillIdle === 0 && a0.state === 'live' && a0.tracks === 'live' && !a0.form && !!g && g.text === '關閉相機' && g.tag === 'BUTTON' && g.type === 'button' && g.w >= 44 && g.h >= 44 && g.inside && g.inView && g.onTop && g.over.length === 0 && !g.hint && g.others >= 12,
        J([pillIdle, a0, g]));
      // --- one tap
      if (g) await tapPill(g, false);
      const a1 = await camNow();
      ok('Q camera pill ' + tag + ': one tap stops every track of the camera, puts the idle picture back with the number box above it, and the focus on 開啟相機',
        a1.state === 'idle' && a1.tracks === 'ended' && a1.src && a1.form && !a1.bar && !a1.pill && a1.focus === 'BUTTON[cam-start]' && a1.box === '' && a1.hash === '#scan' && reqs.length === 0, J(a1));
      // --- a look-up in between, then the camera again
      let s = null, mid = null;
      if (a1.state !== 'idle') throw new Error('the camera is still on after the tap on the pill: the rest of this part cannot run');
      if (a1.form) { await find(cp, 'st003'); s = await snap(cp); mid = [s.hash, s.name, chrome(s, 'st003')]; await cp.click('#results .actions a[href="#scan"]'); await idlePage(cp); }
      await live();
      const g2 = await pill(), a2 = await camNow();
      ok('Q camera pill ' + tag + ': after that a number can be looked up and the camera opened again, with the pill back at the same place',
        J(mid) === J(['#find=st003', 'Will Byers', true]) && a2.state === 'live' && a2.tracks === 'live' && !a2.form && a2.pill && !!g2 && !!g && g2.x === g.x && g2.y === g.y && g2.onTop, J([mid, a2, g2]));
      // --- two taps at the same spot, as a double tap of a finger: the second one comes when the pill is gone and the number box has appeared in its place.
      // (the taps are 0.12 s apart; only a second tap that really came within the guard's third of a second counts, so the camera is opened again when this script was held up)
      await cp.evaluate(() => { window.__tp = []; document.addEventListener('touchstart', e => window.__tp.push([Math.round(performance.now()), e.target.id || e.target.className || e.target.tagName]), true); });
      let dt = null; const dtGaps = [];
      for (let i = 0; i < 4 && !dt; i++) {
        if (i) { await cp.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }); await live(); }
        const gp = await pill(); if (!gp) break;
        await cp.evaluate(() => { window.__tp = []; });
        await cp.touchscreen.tap(gp.x, gp.y); await cp.waitForTimeout(120); await cp.touchscreen.tap(gp.x, gp.y);
        await cp.waitForFunction(() => document.querySelector('#stage').dataset.state !== 'live', null, { timeout: 5000 }).catch(() => {}); await cp.waitForTimeout(800);
        const a3 = await camNow(), taps = await cp.evaluate(() => window.__tp), gap = taps.length === 2 ? taps[1][0] - taps[0][0] : -1;
        dtGaps.push(gap);
        if (a3.state !== 'idle') throw new Error('the camera is still on after two taps on the pill');
        if (gap >= 0 && gap < 330) dt = { gap: gap, on: taps.map(k => k[1]).join(' then '), now: a3 };
      }
      ok('Q camera pill ' + tag + ': a second quick tap at the same spot starts nothing: the camera stays off, nothing is opened or looked up, the address and the empty number box stay as they are',
        !!dt && dt.now.state === 'idle' && dt.now.tracks === 'ended' && dt.now.src && dt.now.form && !dt.now.pill && dt.now.box === '' && dt.now.hash === '#scan' && dt.now.dialogs === 0 && reqs.length === 0, J(dt) + ' ms between the taps: ' + dtGaps.join());
      ok('Q camera pill ' + tag + ': … and that second tap does not put the cursor into the number box, which has just appeared under the finger (on a phone the keyboard would come up)',
        !!dt && dt.now.inBox === false, J(dt && { secondTapOn: dt.on, focus: dt.now.focus, ms: dt.gap }));
    });
  }

  /* ===== 26. what is said aloud for text that is not a number ===== */
  await part('announcements', async () => {
    useCat(); tw.hits = []; reqs = [];
    const xn2 = await ctxOf(); const an = await xn2.newPage(); watch(an);
    await openScan(an); await an.waitForSelector('#formFind'); await metaRead(an);
    await find(an, 'will byers'); const srNot = await said(an);
    let s = await snap(an);
    ok('Q screen reader: text that is not a number is announced as "will byers 不是編號", as the heading says, not as missing from the catalogue', srNot === 'will byers 不是編號' && s.head === '「will byers」不是編號', srNot + ' / ' + s.head);
    await find(an, 'zz9999'); const srNo4 = await said(an);
    s = await snap(an);
    ok('Q screen reader: a well-formed number that is not on file is announced as 目錄裡找不到 zz9999', srNo4 === '目錄裡找不到 zz9999' && s.head === '目錄裡找不到「zz9999」', srNo4 + ' / ' + s.head);
  });

  /* ===== 27. a number without digits ===== */
  await part('a number without digits', async () => {
    useCat(); tw.hits = []; reqs = [];
    cat.files['fig/redsox-0.json'] = { colors: {}, parts: {}, figs: { redsox: fgq('Red Sox Fan') } };
    cat.files['set/a-red.json'] = { sets: { 'redsox-1': bxq('Red Sox Set') } };
    cat.files['set/a-blu.json'] = { sets: { 'bluesox-1': bxq('Blue Sox Set') } };
    const xd2 = await ctxOf(); const dg = await xd2.newPage(); watch(dg);
    await openScan(dg); await dg.waitForSelector('#formFind'); await metaRead(dg);
    cat.hits = [];
    await find(dg, 'redsox');
    let s = await snap(dg), c = await card(dg);
    ok('Q a number without digits that is both a figure (redsox) and a set (redsox-1): "redsox" opens the figure, not the set, reading the figure file only',
      s.hash === '#find=redsox' && s.box === 'redsox' && s.name === 'Red Sox Fan' && s.tags === 'redsox|人偶|Near' && !!c.bl && c.bl.h === BLCAT + 'M=redsox' && chrome(s, 'redsox') && J(files()) === J(['fig/redsox-0.json']), J([s.hash, s.box, s.name, s.tags, c.bl, s.title, files()]));
    cat.hits = [];
    await find(dg, 'bluesox');
    s = await snap(dg); c = await card(dg);
    ok('Q a number without digits that is a set only (bluesox-1): "bluesox" opens the set, after the figure file was tried first',
      s.hash === '#find=bluesox-1' && s.box === 'bluesox-1' && s.name === 'Blue Sox Set' && s.tags === 'bluesox-1|套組|Near' && !!c.bl && c.bl.h === BLCAT + 'S=bluesox-1' && chrome(s, 'bluesox-1') && J(files()) === J(['fig/bluesox-0.json', 'set/a-blu.json']),
      J([s.hash, s.box, s.name, s.tags, c.bl, s.title, files()]));
    // on a page that has read no file yet
    const dg2 = await xd2.newPage(); watch(dg2);
    await openScan(dg2); await dg2.waitForSelector('#formFind'); await metaRead(dg2);
    cat.hits = [];
    await find(dg2, 'redsox-1');
    s = await snap(dg2); c = await card(dg2);
    ok('Q a number without digits: with its -1 written out, "redsox-1" is a set number as before: the set opens and the set file is the only one read', s.hash === '#find=redsox-1' && s.box === 'redsox-1' && s.name === 'Red Sox Set' && s.tags === 'redsox-1|套組|Near' &&
      !!c.bl && c.bl.h === BLCAT + 'S=redsox-1' && J(files()) === J(['set/a-red.json']), J([s.hash, s.box, s.name, s.tags, c.bl, files()]));
  });

  /* ===== 28. the first data file that cannot be read ends the look-up: the other kind is not tried ===== */
  await part('first file unreadable', async () => {
    useCat(); tw.hits = []; tw.body = prices; reqs = [];
    cat.files['fig/col-3.json'] = { colors: {}, parts: {}, figs: { col999: fgq('Mystery Figure') } };      // col999 is a figure; col999-1 (Mystery Bag) is a set
    let down = 'fig/col-3.json';
    const xu = await ctxOf();
    await xu.route('**/data/**', route => { const name = new URL(route.request().url()).pathname.split('/data/')[1]; if (name !== down) return route.fallback(); cat.hits.push(name); return route.abort('failed'); });
    const u = await xu.newPage(); watch(u);
    await openScan(u); await u.waitForSelector('#formFind'); await metaRead(u);
    const errCard = pg => pg.evaluate(() => { const b = document.querySelector('#results .errbox'); return b ? b.textContent : null; });
    const retry = async pg => { if (!(await pg.locator('#results [data-act="find-retry"]').count())) return false; await go(pg, () => pg.click('#results [data-act="find-retry"]')); return true; };
    cat.hits = [];
    await find(u, 'col999'); const srU = await said(u);
    let s = await snap(u), eb = await errCard(u);
    ok('Q first file unreadable: "col999" is a figure and, as col999-1, a set; with the figure file out of reach the error card shows (not the set), and the set file is not even asked for',
      s.head === '這次沒查成功' && eb === '這次沒查成功讀不到目錄資料，可能是網路不穩。再試一次' && s.name === null && s.hash === '#find=col999' && s.box === 'col999' && chrome(s, 'col999') && J(files()) === J(['fig/col-3.json']) &&
      srU === '這次沒查成功。讀不到目錄資料，可能是網路不穩。' && tw.hits.length === 0, J([s.head, eb, s.name, s.hash, s.box, s.title, files(), srU, asked()]));
    down = ''; cat.hits = [];
    await retry(u);
    s = await snap(u);
    ok('Q first file unreadable: 再試一次 finds the figure once its file can be read', s.name === 'Mystery Figure' && s.tags === 'col999|人偶|Near' && s.hash === '#find=col999' && chrome(s, 'col999') && s.focus === 'H2#resHead' && J(files()) === J(['fig/col-3.json']),
      J([s.name, s.tags, s.hash, s.title, s.focus, files()]));
    // the other way round: digits only, the set file is tried first
    down = 'set/n-396.json'; cat.hits = [];
    await find(u, '99001');
    s = await snap(u); eb = await errCard(u);
    ok('Q first file unreadable: "99001" is a figure only; with the set file (tried first for digits) out of reach the error card shows, not the figure, and the figure file is not asked for',
      s.head === '這次沒查成功' && eb === '這次沒查成功讀不到目錄資料，可能是網路不穩。再試一次' && s.name === null && s.hash === '#find=99001' && J(files()) === J(['set/n-396.json']), J([s.head, eb, s.name, s.hash, files()]));
    down = ''; cat.hits = [];
    await retry(u);
    s = await snap(u);
    ok('Q first file unreadable: 再試一次 then finds the figure 99001, the set file first', s.name === 'Promo Figure' && s.tags === '99001|人偶|Promotional' && s.hash === '#find=99001' && J(files()) === J(['set/n-396.json', 'fig/_-0.json']), J([s.name, s.tags, s.hash, files()]));
  });

  /* ===== 29. (changes 2 and 29) the same against the data files the site really serves ===== */
  await part('real data', async () => {
    tw.hits = []; tw.body = prices; tw.mode = 'ok'; reqs = [];
    const xr2 = await ctxOf(); const real2 = [];
    await xr2.route('**/data/**', route => { real2.push(new URL(route.request().url()).pathname.split('/data/')[1]); route.continue(); });      // registered after the fakes, so it is asked first: data/… comes from the server under test
    const r2 = await xr2.newPage(); watch(r2);
    await openAt(r2, '#find=redsox');
    let s = await snap(r2), c = await card(r2);
    ok('Q real data: …#find=redsox opens the figure Redsox, not the set redsox-1, and the set file is not read', s.hash === '#find=redsox' && s.id === 'redsox' && s.name === 'Redsox' && s.tags === 'redsox|人偶|Promotional' && !!c && !!c.bl && c.bl.h === BLCAT + 'M=redsox' &&
      real2.indexOf('fig/redsox-0.json') >= 0 && real2.indexOf('set/a-red.json') < 0, J([s.hash, s.id, s.name, s.tags, c && c.bl, real2]));
    // the files the comparisons need, read through look-ups of other numbers
    await find(r2, 'gb999'); await find(r2, '8755');
    await byAddress(r2, 'gb012a');
    const rs1 = await again(r2, 'gb012'), rs2 = await again(r2, 'GB12', 'button');
    ok('Q real data: gb012a is on screen and "gb012" is typed (gb012a is the only gb012): no history entry is added and the box shows gb012a again; the same for "GB12"',
      J(rs1) === J(stayAt('gb012a', 'Dr. Egon Spengler')) && J(rs2) === J(stayAt('gb012a', 'Dr. Egon Spengler')), J([rs1, rs2]));
    await byAddress(r2, 'col04-10');
    const rs3 = await again(r2, '8804-10');
    ok('Q real data: col04-10 is on screen and "8804-10" is typed: no history entry is added and the box shows col04-10 again', J(rs3) === J(stayAt('col04-10', 'Sailor')) && real2.indexOf('set/n-35.json') >= 0, J([rs3, real2]));
  });
  }
  }
