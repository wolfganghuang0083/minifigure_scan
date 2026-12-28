  /* ---------- V1. the settings switch, the price row and its window with full-size answers, in light and dark ---------- */
  {
  // helpers; every outside host that is not one of the fakes is aborted
  let vseq = 0;
  const vrow = o => { vseq++; return Object.assign({ nindex: 'tw_bid_shopee', oid: 'v' + vseq, item_id: 'tw_bid_shopee:v' + vseq, is_ad: false, is_offline: false, is_notfound: false, is_expired: false, is_adult: false,
    title: 'LEGO 樂高 sw0585 Clone Trooper', purl: 'https://shopee.tw/product/1/' + vseq, affurl: '/r/?i=tw_bid_shopee&id=' + vseq + '&purl=https%3A%2F%2Fshopee.tw%2Fproduct%2F1%2F' + vseq + '&rs=1.abc',
    image: 'https://cf.shopee.tw/file/tw-' + vseq, currency: 'TWD', symbol: '$', price: 500, multiple: { min_price: 0, max_price: 0 }, store: { name: '蝦皮購物' }, shop: { name: 'Shop ' + vseq, username: 'seller' + vseq } }, o); };
  const vbody = list => ({ result: true, total: list.length, is_suggest_query: false, q_suggest: '', list: list });
  const vq = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const vblocked = [];
  const VFAKED = ['api.brickognize.com', 'cdn.rebrickable.com', 'storage.googleapis.com', 'api.biggo.com', 'img2.biggo.com', 'img.biggo.com', 'cf.shopee.tw', 'img.yec.tw', 'mall.iopenmall.tw', 'tshop.r10s.com', 'evil.example'];
  const vmk = async opts => {
    const ctx = await mk(opts);
    await ctx.route('**/*', route => {
      let h = '';
      try { h = new URL(route.request().url()).hostname; } catch (e) {}
      if (h === 'localhost' || h === '127.0.0.1' || VFAKED.indexOf(h) >= 0) return route.fallback();
      vblocked.push(route.request().url());
      return route.abort();
    });
    return ctx;
  };
  const vrowText = p => p.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const vsettle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 30000 }); };
  const vfocus = p => p.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.id ? '#' + a.id : '') + (a.dataset && a.dataset.act ? '[' + a.dataset.act + ']' : '') + (a.tagName === 'A' ? '(' + a.textContent.trim() + ' in ' + a.parentElement.className + ')' : '') : 'none'; });
  const vnote = (name, v) => results.push('NOTE ' + name + ' :: ' + (typeof v === 'string' ? v : JSON.stringify(v)));
  const vfig = (id, price) => { fakeItems = [item(id, 'Fig ' + id, 0.9)]; tw.body = u => vbody([vrow({ price: price || 500, title: 'LEGO ' + vq(u).slice(5) + ' fig' })]); };
  const vset = (id, name) => item(id, name, 0.9, { type: 'set', category: 'Star Wars', external_sites: [{ name: 'bricklink', url: 'https://www.bricklink.com/v2/catalog/catalogitem.page?S=' + id }] });
  const vsetTw = async (pg, on) => { await pg.click('[data-act="settings"]'); await pg.waitForSelector('#dlgSettings[open]'); await pg.waitForTimeout(450); if (on) await pg.locator('#sTw').check({ force: true }); else await pg.locator('#sTw').uncheck({ force: true }); await pg.click('#formSettings [type="submit"]'); await pg.waitForFunction(() => !document.querySelector('#dlgSettings').open); };
  reset();
  const { sw0585, sw585, s75810 } = require('../fixtures/biggo.js');
  const gone = [vrow({ price: 60, title: 'LEGO sw0585 二手身體 已售出', is_offline: true, shop: { username: 'zz1' } })];
  const contrast = () => {
    const parse = s => { const m = /rgba?\(([^)]+)\)/.exec(s)[1].split(/[, /]+/).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
    const mix = (f, b, a) => ({ r: f.r * a + b.r * (1 - a), g: f.g * a + b.g * (1 - a), b: f.b * a + b.b * (1 - a), a: 1 });
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const one = el => {
      const chain = []; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { chain.unshift(n); if (n.tagName === 'DIALOG') break; }
      // from the dialog inwards: each element paints its background on what is there, an opacity group is then faded towards what was under it
      let bg = { r: 255, g: 255, b: 255, a: 1 }, fades = [];
      chain.forEach(n => { const cs = getComputedStyle(n), b = parse(cs.backgroundColor), o = parseFloat(cs.opacity); if (o < 1) fades.push([bg, o]); if (b.a > 0) bg = mix(b, bg, b.a); });
      let fg = parse(getComputedStyle(el).color); fg = mix(fg, bg, fg.a);
      fades.reverse().forEach(f => { fg = mix(fg, f[0], f[1]); bg = mix(bg, f[0], f[1]); });
      const x = lum(fg), y = lum(bg);
      return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100;
    };
    const out = {};
    [['on-sale .st', '#twBody .tlist:not(.off) .st'], ['on-sale .sub', '#twBody .tlist:not(.off) .sub'], ['doubtful .why', '#twBody .tlist:not(.off) .why'], ['delisted .pr', '#twBody .tlist.off .pr'], ['delisted .st', '#twBody .tlist.off .st'],
      ['delisted .nm', '#twBody .tlist.off .nm'], ['delisted .sub', '#twBody .tlist.off .sub'], ['delisted .why', '#twBody .tlist.off .why'], ['help', '#twBody .help']].forEach(p => { const el = document.querySelector(p[1]); if (el) out[p[0]] = one(el); });
    return out;
  };
  for (const scheme of ['light', 'dark']) for (const w of [320, 390]) {
    const x = await vmk({ hasTouch: true, viewport: { width: w, height: 760 }, colorScheme: scheme }); const p = await x.newPage(); watch(p);
    tw.mode = 'ok'; tw.delay = 0;
    tw.body = u => { const q = vq(u); return q === 'LEGO sw0585' ? Object.assign({}, sw0585, { list: sw0585.list.concat(gone) }) : q === 'LEGO sw585' ? sw585 : q === 'LEGO 75810' ? s75810 : vbody([]); };
    await openScan(p);
    if (scheme === 'light') {
      // the settings switch
      await p.click('[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await p.waitForTimeout(450);
      const s = await p.evaluate(() => {
        const box = document.querySelector('#sTw'), lab = box.closest('label'), dlg = document.querySelector('#dlgSettings'), r = document.createRange();
        r.selectNodeContents(Array.from(lab.childNodes).find(n => n.nodeType === 3 && n.textContent.trim()));
        const b = box.getBoundingClientRect(), t = r.getBoundingClientRect(), l = lab.getBoundingClientRect(), d = dlg.getBoundingClientRect();
        return { box: [Math.round(b.width), Math.round(b.height)], label: [Math.round(l.width), Math.round(l.height)], text: [Math.round(t.left), Math.round(t.right), Math.round(t.height)], dlgInner: [Math.round(d.left + 18), Math.round(d.right - 18)], dlgOver: dlg.scrollWidth - dlg.clientWidth,
          other: Array.from(document.querySelectorAll('#sCur,#sApi')).map(e => Math.round(e.getBoundingClientRect().height) + 'x' + Math.round(e.getBoundingClientRect().width)).join(' ') };
      });
      ok('V1 ' + w + 'px settings: the switch is a small box, its label is on one line inside the window, the window does not scroll sideways', s.box[0] <= 24 && s.box[1] <= 24 && s.text[2] < 30 && s.text[0] >= s.dlgInner[0] && s.text[1] <= s.dlgInner[1] + 1 && s.label[1] <= 48 && s.dlgOver <= 0, JSON.stringify(s));
      const tapped = await p.evaluate(() => { const b = document.querySelector('#sTw'), was = b.checked, l = b.closest('label'), r = l.getBoundingClientRect(); const e = document.elementFromPoint(r.left + 60, r.top + r.height / 2); if (e) e.click(); const now = b.checked; if (now !== was) b.click(); return was !== now; });
      ok('V1 ' + w + 'px settings: tapping the label text flips the switch', tapped);
      await p.locator('#dlgSettings').screenshot({ path: path.join(OUT, 'v1-settings-' + w + (process.env.TAG || '') + '.png') });
      await p.keyboard.press('Escape'); await p.waitForTimeout(450);
    }
    fakeItems = [item('sw0585', 'Stormtrooper', 0.93)];
    await scanBy(p, () => pick(p)); await vsettle(p);
    await p.click('.twrow [data-act="tw-open"]'); await p.waitForSelector('#dlgTw[open]'); await p.waitForTimeout(450);
    const d = await p.evaluate(() => {
      const names = Array.from(document.querySelectorAll('#twBody .nm')), cut = names.filter(n => n.scrollHeight > n.clientHeight + 1), dlg = document.querySelector('#dlgTw');
      return { rows: document.querySelectorAll('#twBody .tl').length, pics: document.querySelectorAll('#twBody .tl img').length, saysPic: /請看標題和圖片確認/.test(document.querySelector('#twBody').textContent), help: document.querySelector('#twBody .help').textContent,
        n: names.length, cut: cut.length, ex: cut.slice(0, 1).map(n => n.textContent), subCut: Array.from(document.querySelectorAll('#twBody .sub')).filter(n => n.scrollWidth > n.clientWidth).map(n => n.textContent), over: dlg.scrollWidth - dlg.clientWidth, docOver: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        minRow: Math.min.apply(null, Array.from(document.querySelectorAll('#twBody .tlist a')).map(a => a.getBoundingClientRect().height)), maxRow: Math.max.apply(null, Array.from(document.querySelectorAll('#twBody .tl')).map(a => a.getBoundingClientRect().height)) };
    });
    if (scheme === 'light' && w === 390) ok('V1 sample sw0585 answer: the window does not tell the user to check pictures that are not there', !(d.saysPic && d.pics < d.rows / 2), 'rows ' + d.rows + ', with a picture ' + d.pics + ' :: ' + d.help.slice(0, 110));
    ok('V1 ' + scheme + ' ' + w + 'px: every listing title can be read in full (sample sw0585 answer)', d.cut === 0, d.cut + ' of ' + d.n + ' cut, e.g. ' + JSON.stringify(d.ex) + ' tallest row ' + Math.round(d.maxRow));
    ok('V1 ' + scheme + ' ' + w + 'px: no seller name is cut off', d.subCut.length === 0, JSON.stringify(d.subCut));
    ok('V1 ' + scheme + ' ' + w + 'px: window rows >= 44 px, no sideways overflow', d.minRow >= 44 && d.over <= 1 && d.docOver <= 0, JSON.stringify([d.minRow, d.over, d.docOver]));
    const cr = await p.evaluate(contrast), bad = Object.keys(cr).filter(k => cr[k] < 4.5);
    ok('V1 ' + scheme + ' ' + w + 'px: text in the window, the delisted group included, has contrast >= 4.5:1', bad.length === 0 && cr['delisted .st'] > 0, JSON.stringify(cr));
    if (scheme === 'light' && w === 390) {
      const snap = (await p.locator('#twBody .tlist').first().ariaSnapshot()).split('\n').filter(l => /link/.test(l));
      ok('V1 listing link: price and shop are separate words for a screen reader', snap.length > 0 && snap.every(l => /NT\$[\d,]+ /.test(l)), (snap[0] || '').slice(0, 90) + ' // ' + (snap[1] || '').slice(0, 60));
      const snap2 = (await p.locator('#twBody .tlist').nth(1).ariaSnapshot()).split('\n').filter(l => /link/.test(l));
      vnote('V1 a doubtful listing as a screen reader gets it', (snap2[0] || '').slice(0, 120));
    }
    await p.screenshot({ path: path.join(OUT, 'v1-window-' + scheme + '-' + w + (process.env.TAG || '') + '.png') });
    await p.keyboard.press('Escape'); await p.waitForTimeout(450);
    // a set
    fakeItems = [vset('75810-1', 'The Upside Down')];
    await scanBy(p, () => pick(p)); await vsettle(p);
    const m = await p.evaluate(() => { const r0 = document.querySelector('#results .twrow'), b = r0.querySelector('.big'), r = document.createRange(); r.selectNodeContents(b); return { text: b.textContent, need: Math.round(r.getBoundingClientRect().width * 10) / 10, have: b.clientWidth, sw: b.scrollWidth, h: Math.round(r0.getBoundingClientRect().height), fs: getComputedStyle(b).fontSize, btn: Math.round(r0.querySelector('.btn').getBoundingClientRect().height) }; });
    ok('V1 ' + scheme + ' ' + w + 'px: the real 75810 range is shown whole in a 76 px row', m.sw <= m.have && m.need <= m.have && m.h === 76 && m.btn >= 44, JSON.stringify(m));
    if (w === 320) await p.locator('#results .twrow').screenshot({ path: path.join(OUT, 'v1-row-75810-' + scheme + (process.env.TAG || '') + '.png') });
    await x.close();
  }
  ok('V1 no request left localhost except to the fakes', vblocked.length === 0, vblocked.join(' '));
  }
