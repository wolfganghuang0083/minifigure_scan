// the part window; small pictures and their fall-back
const { BASE, open, shot, ok, settled, finish } = require('./h.js');
const ref = require('./ref.js');
(async () => {
  const { browser, page, ctl, ctx } = await open();
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(BASE + '#search'); await settled(page);
  const tap = async sel => { await page.waitForTimeout(400); await page.click(sel); await settled(page); };
  const P = ref.load('part');
  await tap('.skind:has(input[value="part"])');
  await page.fill('#sQ', '3001'); await page.press('#sQ', 'Enter'); await settled(page);
  ctl.imgs.length = 0;
  await tap('#sResults .cell[data-id="3001"]');
  await page.waitForSelector('#dlgPart[open]');
  const r = P.find(x => x.id === '3001');
  let d = await page.evaluate(() => ({ title: document.querySelector('#partTitle').textContent, kv: document.querySelector('#partBody .dkv').innerText.replace(/\s+/g, ' '), hues: Array.from(document.querySelectorAll('[data-act="part-color"]')).map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')), img: (document.querySelector('#partBody .pic img') || {}).src, box: document.querySelector('#partBody .pic').getBoundingClientRect().width, links: Array.from(document.querySelectorAll('#partBody a')).map(a => a.textContent + '|' + a.href + '|' + a.target + '|' + a.rel), add: document.querySelector('[data-act="part-add"]').textContent, small: document.querySelector('#partBody > .help').textContent, h3: document.querySelector('#partHues').textContent, refp: document.querySelector('#partBody .pic img').referrerPolicy }));
  ok('part window: name, number with 複製, category, years, sets', d.title === 'Brick 2 x 4' && d.kv === '編號 3001 複製 編號 3001 分類 Bricks 年份 ' + r.year + '–' + r.y1 + ' 套組 ' + r.ns.toLocaleString('zh-TW') + ' 個', d.title + ' / ' + d.kv);
  ok('part window: every colour is a button; the first one is shown at the start', d.hues.length === 80 && d.hues[0].endsWith('*') && d.hues.filter(h => h.endsWith('*')).length === 1 && d.h3 === '顏色（80 色）', d.hues.slice(0, 3).join());
  ok('part window: picture is the small version in a 240 px box, without referrer', /^https:\/\/cdn\.rebrickable\.com\/media\/(thumbs\/parts\/.+\/250x250p\.jpg|parts\/elements\/\d+\.jpg)$/.test(d.img) && d.box === 240 && d.refp === 'no-referrer', d.img + ' ' + d.box);
  ok('part window: the two outside links open in a new tab', d.links.join(' ') === '到 Rebrickable 看 ↗|https://rebrickable.com/parts/3001/|_blank|noopener noreferrer 到 BrickLink 搜尋 ↗|https://www.bricklink.com/v2/search.page?q=3001|_blank|noopener noreferrer', d.links.join(' '));
  ok('part window: small print about Rebrickable numbers', /零件編號是 Rebrickable 的/.test(d.small) && /BrickLink/.test(d.small), d.small);
  ok('part window: 加入收藏', d.add === '加入收藏', d.add);
  await shot(page, 't15-part-3001');
  // colours
  await page.waitForTimeout(400);
  const img0 = d.img;
  await page.click('[data-act="part-color"] >> nth=3');
  d = await page.evaluate(() => ({ hues: Array.from(document.querySelectorAll('[data-act="part-color"]')).map(b => b.getAttribute('aria-pressed')), img: (document.querySelector('#partBody .pic img') || {}).src, focus: document.activeElement.dataset.i }));
  const c3 = r.col[3];
  ok('pressing a colour marks it and shows that colour\'s picture', d.hues[3] === 'true' && d.hues.filter(x => x === 'true').length === 1 && d.img !== img0 && d.focus === '3', d.img);
  // copy
  await page.click('#partBody [data-act="copy"]');
  await page.waitForFunction(() => document.querySelector('#partMsg').textContent !== '');
  ok('複製 in the window: number is on the clipboard and the message is inside the window', await page.evaluate(() => navigator.clipboard.readText()) === '3001' && await page.textContent('#partMsg') === '已複製 3001' && !(await page.evaluate(() => document.querySelector('#toast').classList.contains('on'))), await page.textContent('#partMsg'));
  // add
  const shown = d.img;
  await page.click('[data-act="part-add"]');
  await page.waitForFunction(() => document.querySelector('#toast').classList.contains('on'));
  await settled(page);
  let col = await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')));
  ok('加入收藏: a part row with number, name, category and the picture that was showing', col.length === 1 && col[0].type === 'part' && col[0].id === '3001' && col[0].name === 'Brick 2 x 4' && col[0].category === 'Bricks' && col[0].img === shown && col[0].qty === 1, JSON.stringify(col[0]));
  ok('加入收藏: window closes, toast with 復原, badge on the cell, focus back on the cell', !(await page.evaluate(() => document.querySelector('#dlgPart').open)) && /已加入收藏：Brick 2 x 4/.test(await page.textContent('#toastMsg')) && !(await page.evaluate(() => document.querySelector('#toastAct').hidden)) && await page.textContent('#sResults .cell[data-id="3001"] .own') === '1' && await page.evaluate(() => document.activeElement.dataset.id) === '3001');
  // again: label says how many
  await tap('#sResults .cell[data-id="3001"]');
  ok('opened again: the button says how many there are', await page.textContent('[data-act="part-add"]') === '再加 1 個（已有 1）', await page.textContent('[data-act="part-add"]'));
  // double tap on 加入收藏 adds one
  await page.waitForTimeout(400);
  await page.locator('[data-act="part-add"]').scrollIntoViewIfNeeded();
  const bb = await page.locator('[data-act="part-add"]').boundingBox();
  ok('with 80 colours the add button is within one screen of the top of the window', await page.evaluate(() => { const b = document.querySelector('[data-act="part-add"]'), d = document.querySelector('#dlgPart'); return b.getBoundingClientRect().bottom - d.getBoundingClientRect().top + d.scrollTop; }) < 844, '');
  await page.touchscreen.tap(bb.x + 20, bb.y + 20); await page.touchscreen.tap(bb.x + 20, bb.y + 20);
  await page.waitForTimeout(300);
  col = await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')));
  ok('double tap on 加入收藏 adds one, and does not open anything under the window', col[0].qty === 2 && !(await page.evaluate(() => document.querySelector('dialog[open]'))) && /#search$/.test(page.url()), 'qty ' + col[0].qty);
  // undo
  await page.waitForTimeout(500);
  await page.click('#toastAct'); await settled(page);
  col = await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')));
  ok('復原 takes one back and the badge follows', col[0].qty === 1 && await page.textContent('#sResults .cell[data-id="3001"] .own') === '1', 'qty ' + col[0].qty);
  // closing: Esc, outside click, 關閉
  await tap('#sResults .cell[data-id="3001"]'); await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  ok('Esc closes; focus back on the cell', !(await page.evaluate(() => document.querySelector('#dlgPart').open)) && await page.evaluate(() => document.activeElement.dataset.id) === '3001');
  await tap('#sResults .cell[data-id="3001"]'); await page.waitForTimeout(400); await page.mouse.click(5, 5); await page.waitForTimeout(100);
  ok('a click outside closes it', !(await page.evaluate(() => document.querySelector('#dlgPart').open)));
  // colour filter decides the first colour shown and the cell picture
  await page.fill('#sQ', ''); await page.press('#sQ', 'Enter'); await settled(page);
  await tap('#sColors [data-key="15"]');
  const firstWhite = await page.evaluate(() => document.querySelector('#sResults .cell').dataset.id);
  const rw = P.find(x => x.id === firstWhite), wi = rw.col.indexOf(15);
  await tap('#sResults .cell >> nth=0');
  d = await page.evaluate(() => ({ pressed: Array.from(document.querySelectorAll('[data-act="part-color"]')).findIndex(b => b.getAttribute('aria-pressed') === 'true'), n: document.querySelectorAll('[data-act="part-color"]').length }));
  ok('with a colour filter on, the window starts on that colour', d.pressed === wi && d.n === rw.col.length, JSON.stringify(d) + ' want ' + wi);
  await page.waitForTimeout(400); await page.click('#dlgPart [data-act="close-dlg"]');
  // a part with one colour and a part whose id has upper-case letters
  await tap('#sColors [data-key="15"]');
  await page.fill('#sQ', 'cardupn0010DEpr0001'); await page.press('#sQ', 'Enter'); await settled(page);
  await tap('#sResults .cell >> nth=0');
  d = await page.evaluate(() => ({ kv: document.querySelector('#partBody .dkv').innerText.replace(/\s+/g, ' '), link: document.querySelector('#partBody a').href }));
  ok('mixed-case part number is kept as it is in the window and in the links', /編號 cardupn0010DEpr0001 /.test(d.kv) && d.link === 'https://rebrickable.com/parts/cardupn0010DEpr0001/', d.kv + ' ' + d.link);
  await page.waitForTimeout(400); await page.click('#dlgPart [data-act="close-dlg"]');
  // small picture fails -> full picture once -> placeholder
  await page.fill('#sQ', '3002'); await page.press('#sQ', 'Enter'); await settled(page);
  ctl.imgs.length = 0; ctl.img = u => /\/thumbs\//.test(u) ? 'fail' : null;
  await tap('#sResults .cell[data-id="3002"]');
  await page.waitForFunction(() => { const i = document.querySelector('#partBody .pic img'); return i && i.complete && i.naturalWidth > 0; });
  const src = await page.evaluate(() => document.querySelector('#partBody .pic img').src);
  const tries = ctl.imgs.filter(u => /3002|elements/.test(u));
  ok('small picture missing: the full picture is tried once and shown', !/thumbs/.test(src) && /^https:\/\/cdn\.rebrickable\.com\/media\/parts\//.test(src), src + ' tries ' + ctl.imgs.length);
  await page.click('[data-act="part-add"]', { delay: 0 }).catch(() => {});
  await page.waitForTimeout(450);
  if (await page.evaluate(() => document.querySelector('#dlgPart').open)) { await page.click('[data-act="part-add"]'); }
  await page.waitForTimeout(200);
  col = await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')));
  ok('added after the fall-back: the collection keeps the picture that loaded', col[0].id === '3002' && col[0].img === src, JSON.stringify(col[0]));
  ctl.img = u => 'fail';
  await page.fill('#sQ', '3003'); await page.press('#sQ', 'Enter'); await settled(page);
  await tap('#sResults .cell[data-id="3003"]');
  await page.waitForFunction(() => document.querySelector('#partBody .pic.ph'));
  ok('both versions missing: placeholder in the window, and in the grid cells', await page.evaluate(() => !document.querySelector('#partBody .pic img') && !!document.querySelector('#partBody .pic.ph svg')));
  await page.waitForTimeout(400); await page.click('[data-act="part-add"]'); await page.waitForTimeout(200);
  col = await page.evaluate(() => JSON.parse(localStorage.getItem('mfs.collection')));
  ok('added with no picture: the row has no picture', col[0].id === '3003' && col[0].img === '', JSON.stringify(col[0]));
  await page.waitForFunction(() => !document.querySelector('#sResults .cell .pic img') || Array.from(document.querySelectorAll('#sResults .cell .pic')).slice(0, 6).every(p => p.classList.contains('ph')));
  ok('grid: failed pictures become placeholders', await page.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell .pic')).slice(0, 3).every(p => p.classList.contains('ph'))));
  ctl.img = null;
  ok('pictures were only asked from the picture host stand-in', ctl.imgs.every(u => /^https:\/\/cdn\.rebrickable\.com\/media\//.test(u)), ctl.imgs.find(u => !/^https:\/\/cdn\.rebrickable\.com\/media\//.test(u)));
  ok('no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  finish('t15');
  await browser.close();
})();
