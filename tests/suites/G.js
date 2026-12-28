  /* ---------- G. how the pages look and handle on a phone: the search page (start page), the bottom bar with its raised scan button, and every other page and window under that bar ---------- */
  {
  reset();
  // The lists under data/ are the real ones of the site under test (long names, real numbers of rows); recognition, prices and pictures are faked as in the other suites.
  // hold.data / hold.pics: a RegExp; a file or a picture whose address matches waits until letGo(). hold.fail: pictures that match cannot be loaded.
  const hold = { data: null, pics: null, fail: null, waiting: [] };
  const letGo = () => { hold.data = hold.pics = null; hold.waiting.splice(0).forEach(f => f()); };
  const held = () => new Promise(r => hold.waiting.push(r));
  const until = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 4000)) { if (await fn()) return true; await new Promise(r => setTimeout(r, 25)); } return false; };
  // stand-in pictures: tall ones for figures, wide ones for sets, square ones for parts, like the real host has them
  const PIC = u => { const part = /\/parts\//.test(u), tall = /\/fig-|\/fig\//.test(u), w = part ? 250 : tall ? 170 : 250, h = part ? 250 : tall ? 250 : 170; return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><rect width="' + w + '" height="' + h + '" fill="#fff"/><rect x="' + w * .2 + '" y="' + h * .15 + '" width="' + w * .6 + '" height="' + h * .7 + '" fill="#c33"/></svg>'; };

  // what every page gets before its own script runs: the tools the checks measure with (window.__G), a count of camera requests, and a record of everything a screen reader would be told
  const TOOLS = () => {
    const G = window.__G = {}, root = () => document.documentElement;      // the page has no <html> yet when this runs
    const md = navigator.mediaDevices;
    G.cam = 0;
    if (md && md.getUserMedia) { const f = md.getUserMedia.bind(md); md.getUserMedia = c => { G.cam++; return f(c); }; }
    const cut = (s, n) => { s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
    G.nm = e => { if (!e) return 'nothing'; if (e.nodeType !== 1) e = e.parentElement; const d = e.dataset || {}, c = typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : '';
      return e.tagName.toLowerCase() + (e.id ? '#' + e.id : c) + (d.act ? '[' + d.act + (d.which ? ':' + d.which : '') + ']' : '') + (d.tab ? '[' + d.tab + ']' : '') + (e.name ? '[' + e.name + (e.type === 'radio' ? '=' + e.value : '') + ']' : '') + (e.getAttribute('aria-label') || e.textContent.trim() ? '"' + cut(e.getAttribute('aria-label') || e.textContent, 18) + '"' : ''); };
    const box = e => e.getBoundingClientRect(), r1 = v => Math.round(v * 10) / 10;
    G.at = e => { if (typeof e === 'string') e = document.querySelector(e); if (!e || !e.getClientRects().length) return null; const r = box(e); return { x: r1(r.left), y: r1(r.top), w: r1(r.width), h: r1(r.height), r: r1(r.right), b: r1(r.bottom), cx: r1((r.left + r.right) / 2), cy: r1((r.top + r.bottom) / 2) }; };
    // where the text itself is (not the box around it)
    G.ink = (e, i) => { if (typeof e === 'string') e = document.querySelector(e); if (!e) return null; const t = document.createRange(); t.selectNodeContents(e); const r = t.getBoundingClientRect(); return { x: r1(r.left), y: r1(r.top), w: r1(r.width), h: r1(r.height), r: r1(r.right), b: r1(r.bottom), cx: r1((r.left + r.right) / 2), cy: r1((r.top + r.bottom) / 2) }; };
    // pictures that are not wholly inside their frame (the history's small photos fill theirs on purpose)
    G.pics = () => { const all = Array.from(G.scope().querySelectorAll('.pic img, .thumb img')).filter(i => !i.closest('.hist') && i.naturalWidth && G.shown(i)); return { n: all.length, tall: all.filter(i => i.naturalHeight > i.naturalWidth * 1.2).length, out: all.filter(i => { const a = box(i), b = box(i.closest('.pic, .thumb')); return a.left < b.left - 0.6 || a.top < b.top - 0.6 || a.right > b.right + 0.6 || a.bottom > b.bottom + 0.6 || getComputedStyle(i).objectFit !== 'contain'; }).map(i => { const a = box(i), b = box(i.closest('.pic, .thumb')); return G.nm(i.closest('.pic, .thumb')) + ' ' + r1(b.width) + 'x' + r1(b.height) + ' picture ' + r1(a.width) + 'x' + r1(a.height); }).slice(0, 3) }; };
    G.scope = () => { const d = document.querySelectorAll('dialog[open]'); return d.length ? d[d.length - 1] : document.body; };
    const hiddenText = e => { const h = e.closest('.sr-only'); return !!h; };
    G.shown = e => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && box(e).width > 0 && box(e).height > 0;
    // the part of the page an element can be seen in: what its scrolling or clipping parents leave of it
    G.clip = (e, hardOnly, self) => { const c = { l: -1e6, t: -1e6, r: 1e6, b: 1e6 };
      for (let p = self ? e : e.parentElement; p && p !== document.body && p !== root(); p = p.parentElement) { const s = getComputedStyle(p), q = box(p), X = hardOnly ? /hidden|clip/.test(s.overflowX) : s.overflowX !== 'visible', Y = hardOnly ? /hidden|clip/.test(s.overflowY) : s.overflowY !== 'visible';
        if (X) { c.l = Math.max(c.l, q.left); c.r = Math.min(c.r, q.right); } if (Y) { c.t = Math.max(c.t, q.top); c.b = Math.min(c.b, q.bottom); } }
      return c; };
    const seen = (q, c) => ({ left: Math.max(q.left, c.l), top: Math.max(q.top, c.t), right: Math.min(q.right, c.r), bottom: Math.min(q.bottom, c.b) });
    G.controls = scope => { scope = scope || G.scope(); return Array.from(scope.querySelectorAll('a[href], button, input, select, textarea')).filter(e => G.shown2(e) && !hiddenText(e)); };
    G.shown2 = e => { const r = box(e); if (!(r.width > 0 && r.height > 0)) return false; return e.checkVisibility({ visibilityProperty: true }); };      // the invisible radio over a chip counts: it is what the finger hits
    // every line of visible text: { e: its element, t: the text, q: its box }
    G.texts = scope => { scope = scope || G.scope(); const out = [], w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT); let n, k = 0;
      while ((n = w.nextNode())) { const e = n.parentElement; if (!n.data.trim() || !e || e.closest('script,style,noscript,option,svg') || (scope === document.body && e.closest('dialog')) || !G.shown(e) || hiddenText(e)) continue;
        if (++k > 1500) break;
        const g = document.createRange(); g.selectNodeContents(n); const c = G.clip(e, false, true);
        Array.from(g.getClientRects()).forEach(q => { if (q.width < 1) return; const v = seen(q, c); if (v.right - v.left > 0.5 && v.bottom - v.top > 0.5) out.push({ e, t: n.data, q }); }); }
      return out; };
    // sideways: how much the page is wider than the screen, and what sticks out
    G.wide = () => { const cw = root().clientWidth, out = []; Array.from(document.body.querySelectorAll('*')).forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return; if (!G.shown(e) || hiddenText(e)) return; const v = seen(box(e), G.clip(e)); if (v.right > v.left && v.bottom > v.top && (v.right > cw + 0.6 || v.left < -0.6)) out.push(G.nm(e) + ' ' + r1(v.left) + '…' + r1(v.right)); });
      const d = G.scope(); return { over: root().scrollWidth - cw, vv: Math.round(window.visualViewport.width * window.visualViewport.scale) - cw, inDlg: d === document.body ? 0 : d.scrollWidth - d.clientWidth, out: out.slice(0, 6) }; };
    // text that a parent cuts off, or that sticks out of the button it belongs to. A cut on purpose (… at the end, two lines at most) is allowed only where the list says so
    G.cutOff = (okSel, noHint) => { const out = []; G.texts().forEach(x => { const e = x.e, q = x.q, fs = parseFloat(getComputedStyle(e).fontSize), mid = (q.top + q.bottom) / 2, top = mid - fs * 0.45, bot = mid + fs * 0.45, c = G.clip(e, true, true);
        if (okSel && e.closest(okSel)) return;
        if (q.left < c.l - 1 || q.right > c.r + 1 || top < c.t - 1 || bot > c.b + 1) { out.push('cut: ' + G.nm(e)); return; }
        const own = e.closest('button, .btn, .tab, .schip .b, .tag, .chip span, .tabbar a, .own, .cnt, select'); if (own) { const b = box(own); if (q.left < b.left - 1 || q.right > b.right + 1 || top < b.top - 1 || bot > b.bottom + 1) out.push('outside its button: ' + G.nm(own) + ' text ' + r1(q.left) + '…' + r1(q.right) + ' box ' + r1(b.left) + '…' + r1(b.right)); } });
      // a chosen value or a placeholder that does not fit its field
      const cv = document.createElement('canvas').getContext('2d');
      if (!noHint) G.controls().forEach(e => { const s = getComputedStyle(e); let t = '', room = e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); if (e.tagName === 'SELECT') t = e.selectedOptions[0] ? e.selectedOptions[0].text : ''; else if (e.tagName === 'INPUT' && /^(text|search|url|number)$/.test(e.type)) t = e.value ? '' : e.placeholder; if (!t) return; cv.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily; const w = cv.measureText(t).width; if (w > room + 1) out.push('does not fit: ' + G.nm(e) + ' "' + t + '" needs ' + r1(w) + ' has ' + r1(room)); });
      return out.slice(0, 8); };
    // two pieces of text, or two things to press, on top of each other
    G.overlap = () => { const out = [], T = G.texts().map(x => { const fs = parseFloat(getComputedStyle(x.e).fontSize), mid = (x.q.top + x.q.bottom) / 2, v = seen({ left: x.q.left, right: x.q.right, top: mid - fs * 0.45, bottom: mid + fs * 0.45 }, G.clip(x.e, false, true)); return { e: x.e, q: v }; }).sort((a, b) => a.q.top - b.q.top);
      const hits = (list, min, skip) => { for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length && list[k].q.top < list[i].q.bottom; k++) { const a = list[i], b = list[k]; if (a.e === b.e || skip(a.e, b.e)) continue; const w = Math.min(a.q.right, b.q.right) - Math.max(a.q.left, b.q.left), h = Math.min(a.q.bottom, b.q.bottom) - Math.max(a.q.top, b.q.top); if (w > min && h > min) out.push(G.nm(a.e) + ' × ' + G.nm(b.e) + ' ' + r1(w) + 'x' + r1(h)); } };
      const bar = e => !!e.closest('.tabbar, .toast');
      hits(T, 1, (a, b) => bar(a) !== bar(b));
      hits(G.controls().map(e => ({ e, q: seen(box(e), G.clip(e)) })).filter(x => x.q.right > x.q.left && x.q.bottom > x.q.top).sort((a, b) => a.q.top - b.q.top), 3.5, (a, b) => bar(a) !== bar(b) || a.contains(b) || b.contains(a) || (a.type === 'range' && b.type === 'range'));
      return out.slice(0, 8); };
    // things to press that something else covers (the bar, the round button, a toast): each is tried in the middle and near its four corners
    G.covered = sel => { const out = [], W = root().clientWidth, H = window.innerHeight; G.controls().filter(e => !e.closest('.tabbar') && (!sel || e.matches(sel) || e.closest(sel))).forEach(e => { const c = G.clip(e), v = seen(box(e), c), l = Math.max(v.left, 0), r = Math.min(v.right, W), t = Math.max(v.top, 0), b = Math.min(v.bottom, H); if (r - l < 4 || b - t < 4) return;
        const by = new Set(), inn = 3 + Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, (b - t) / 2) * 0.3; [[0.5, 0.5], [0, 0], [1, 0], [0, 1], [1, 1], [0.5, 1]].forEach(p => { const x = l + inn + (r - l - 2 * inn) * p[0], y = t + inn + (b - t - 2 * inn) * p[1], h = document.elementFromPoint(x, y); if (!h || h === e || e.contains(h) || h.contains(e) || (e.type === 'range' && h.closest('#sRange')) || (h.closest('label') && h.closest('label').contains(e))) return; by.add(G.nm(h.closest('.tabbar a, .tabbar, button, a, .toast') || h)); });
        if (by.size) out.push(G.nm(e) + ' under ' + Array.from(by).join(', ')); }); return out; };
    // the lowest thing on the page (text, picture, something to press), and where the bar and its round button begin
    G.bottom = () => { const main = document.querySelector('main'); let low = 0, who = null; Array.from(main.querySelectorAll('*')).forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return; if (!G.shown(e) || hiddenText(e) || !(e.matches('a, button, input, select, img, svg, .pic, .thumb, video, .stage') || Array.from(e.childNodes).some(n => n.nodeType === 3 && n.data.trim()))) return; const v = seen(box(e), G.clip(e)); if (v.right > v.left && v.bottom > low) { low = v.bottom; who = e; } });
      return { low: r1(low), who: G.nm(who), scan: r1(box(document.querySelector('.tabbar a.scan')).top), bar: r1(box(document.querySelector('.tabbar')).top), y: Math.round(scrollY), max: root().scrollHeight - window.innerHeight }; };
    G.small = (sel, min) => G.controls().filter(e => (!sel || e.matches(sel) || e.closest(sel)) && !(e.tagName === 'A' && getComputedStyle(e).display === 'inline')).map(e => { const h = e.type === 'range' ? document.querySelector('#sRange') : e.type === 'checkbox' && e.closest('label') ? e.closest('label') : e, r = box(h); return [e, r.width, r.height]; }).filter(x => Math.min(x[1], x[2]) < min - 0.1).map(x => G.nm(x[0]) + ' ' + r1(x[1]) + 'x' + r1(x[2]));

    // colours as they are painted: every background from the page up to the element laid over each other, with their opacities
    const rgba = s => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return [0, 0, 0, 0]; const v = m[1].split(/[ ,/]+/).map(Number); return [v[0], v[1], v[2], v[3] === undefined || isNaN(v[3]) ? 1 : v[3]]; };
    const over = (a, b) => [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    G.ratio = (a, b) => { const x = lum(a), y = lum(b); return Math.round((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) * 100) / 100; };
    const fade = e => { let o = 1; for (; e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
    G.under = e => { const list = []; for (let p = e; p && p.nodeType === 1; p = p.parentElement) { list.unshift(p); if (p.tagName === 'DIALOG') break; } let c = rgba(getComputedStyle(document.body).backgroundColor); c[3] = 1; list.forEach(p => { if (p === root() || p === document.body) return; const b = rgba(getComputedStyle(p).backgroundColor); if (b[3]) { b[3] *= fade(p); c = over(b, c); } }); return c; };
    G.hex = c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    G.colour = (e, prop, pseudo) => { const c = rgba(getComputedStyle(e, pseudo || null)[prop]); c[3] *= fade(e); return c; };
    // visible text whose colour is too close to what is behind it (4.5:1; 3:1 from 24 px, or 18.66 px bold). Text on the photo stage and on pictures is left to the eye; a switched-off control is exempt
    G.pale = () => { const out = {}, all = []; const look = (e, c, what, fs, fw) => { const bg = G.under(e), col = over(c, bg), r = G.ratio(col, bg), need = fs >= 24 || (fs >= 18.66 && fw >= 700) ? 3 : 4.5; all.push(r); if (r < need) { const k = G.hex(col) + ' on ' + G.hex(bg); if (!out[k]) out[k] = what + ' ' + r + ':1 (' + k + ')'; } };
      G.texts().forEach(x => { const s = getComputedStyle(x.e); if (x.e.closest(':disabled, .stage')) return; look(x.e, G.colour(x.e, 'color'), G.nm(x.e), parseFloat(s.fontSize), +s.fontWeight); });
      G.controls().forEach(e => { if (e.disabled) return; const s = getComputedStyle(e); if (e.placeholder && !e.value) look(e, G.colour(e, 'color', '::placeholder'), G.nm(e) + ' placeholder', parseFloat(s.fontSize), +s.fontWeight); else if (e.tagName === 'SELECT' || (e.value && /^(text|search|url|number)$/.test(e.type))) look(e, G.colour(e, 'color'), G.nm(e) + ' value', parseFloat(s.fontSize), +s.fontWeight); });
      return { bad: Object.keys(out).map(k => out[k]), n: all.length, low: Math.min.apply(null, all) }; };

    // what a screen reader is told: every text put into a live region, in order
    G.said = [];
    document.addEventListener('DOMContentLoaded', () => { const last = new Map(); new MutationObserver(ms => { const hit = new Set(); ms.forEach(m => { const n = m.target.nodeType === 1 ? m.target : m.target.parentElement, r = n && n.closest('[role="status"], [role="alert"], [aria-live]'); if (r) hit.add(r); }); hit.forEach(r => { const t = r.textContent.trim(); if (t !== last.get(r)) { last.set(r, t); if (t && r.getClientRects().length) G.said.push((r.id || 'live') + ': ' + t); } }); }).observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] }); });

    // the search page in one line: what a tap can have changed
    G.state = () => { const q = s => document.querySelector(s), all = s => Array.from(document.querySelectorAll(s)), t = e => e ? e.textContent.trim() : '-'; return [location.hash || '#', (all('main > section').find(s => !s.hidden) || {}).id, 'dlg=' + all('dialog[open]').map(d => d.id).join('+'), 'kind=' + (q('input[name="skind"]:checked') || {}).value, 'q=' + q('#sQ').value, 'sort=' + q('#sSort').value, q('[data-act="s-dir"]').getAttribute('aria-label'), q('[data-act="s-view"]').getAttribute('aria-label'), 'scope=' + q('[data-act="s-scope"]').getAttribute('aria-pressed'), 'filters=' + q('[data-act="s-filters"]').getAttribute('aria-expanded'), 'years=' + q('#sY0').value + '-' + q('#sY1').value, 'chips=' + all('.schip[aria-pressed="true"]').map(e => e.dataset.which + ':' + e.dataset.key).join('+'), 'groups=' + all('.sg').slice(0, 6).map(e => t(e.querySelector('.nm')) + (e.querySelector('[aria-expanded="false"]') ? '(shut)' : '')).join('+'), 'cells=' + all('#sResults .cell').length, 'note=' + t(q('.sg .n')), 'card=' + t(q('#resHead')), 'own=' + (localStorage.getItem('mfs.collection') || '').length].join(' | '); };
  };

  const ctxs = [], browsers = [];
  const dress = async (c, o) => {
    ctxs.push(c); await c.addInitScript(TOOLS);
    await c.route('**/data/**', async r => { const n = new URL(r.request().url()).pathname.split('/data/')[1]; cat.hits.push(n); if (hold.data && hold.data.test(n)) await held(); await r.continue().catch(() => {}); });
    await c.route('https://cdn.rebrickable.com/**', async r => { const u = r.request().url(); if (hold.pics && hold.pics.test(u)) await held(); if (hold.fail && hold.fail.test(u)) return r.abort('failed').catch(() => {}); await r.fulfill({ status: 200, contentType: 'image/svg+xml', body: PIC(u) }).catch(() => {}); });
    await c.route('https://storage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: PIC(r.request().url()) }).catch(() => {}));      // scan results, and figures the catalogue has no picture of
    const np = c.newPage.bind(c); c.newPage = async () => { const p = await np(); p.setDefaultTimeout(12000); watch(p); return p; };
    return c;
  };
  const mkG = async (vp, o) => dress(await mk(Object.assign({ viewport: { width: vp[0], height: vp[1] } }, vp[2] ? {} : { hasTouch: true, isMobile: true }, o || {})));
  const part = async (name, fn) => {
    if (process.env.ONLY && !new RegExp(process.env.ONLY).test(name)) return;      // ONLY=<regex> runs just the parts whose name matches
    const t0 = Date.now(); let err = '';
    reset(); letGo(); hold.fail = null;
    try { await fn(); } catch (e) { err = String((e && e.stack) || e).split('\n').filter(l => l.trim()).slice(0, 5).join(' '); }
    ok('G [' + name + '] ran to its end', !err, err);
    letGo(); hold.fail = null;
    while (ctxs.length) await ctxs.pop().close().catch(() => {});
    while (browsers.length) await browsers.pop().close().catch(() => {});
    if (process.env.TIMES) console.log('  ' + name + ' ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
    reset();
  };

  const S320 = [320, 568], S390 = [390, 844], S430 = [430, 932], LAND = [844, 390], DESK = [1280, 800, true];
  const J = v => JSON.stringify(v);
  const settled = page => page.waitForFunction(() => { const b = document.querySelector('#sResults'); return b && !b.hasAttribute('aria-busy') && (b.querySelector('.cell') || b.querySelector('.empty')); });
  // a fresh load of the page at an address behind the #
  const go = async (page, hash) => { if (page.url().split('#')[0] === URL0) await page.goto('about:blank'); await page.goto(URL0 + (hash || '')); if (!hash || /^#search/.test(hash)) await settled(page); };
  const calm = page => page.waitForTimeout(400);      // past the moment in which the page ignores taps
  const mid = (page, sel, n) => page.evaluate(([s, n]) => { const e = document.querySelectorAll(s)[n || 0]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; }, [sel, n || 0]);
  const at = (page, sel) => page.evaluate(s => window.__G.at(s), sel);
  const tapAt = async (page, p) => { if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); };
  // (what is off the screen or under the bar is scrolled to the middle first, as a person would)
  const tap = async (page, sel, n) => { await page.evaluate(([s, n]) => { const e = document.querySelectorAll(s)[n]; if (!e) return; const r = e.getBoundingClientRect(), h = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); if (!h || h.closest('.tabbar') && !e.closest('.tabbar')) e.scrollIntoView({ block: 'center' }); }, [sel, n || 0]);
    const p = await mid(page, sel, n); if (!p) throw new Error('nothing to tap: ' + sel); await tapAt(page, p); return p; };
  const kind = async (page, k) => { await calm(page); await tap(page, 'input[name="skind"][value="' + k + '"]'); await page.waitForFunction(k => document.querySelector('input[name="skind"]:checked').value === k, k); await settled(page); };
  const state = page => page.evaluate(() => window.__G.state());
  const focusOf = page => page.evaluate(() => { const a = document.activeElement; return !a || a === document.body ? 'none' : a.id ? '#' + a.id : a.name === 'skind' ? 'skind=' + a.value : a.classList.contains('cell') ? 'cell ' + a.dataset.id : a.dataset && a.dataset.act ? a.dataset.act + (a.dataset.which ? ':' + a.dataset.which : '') + (a.dataset.key != null && a.dataset.act === 's-chip' ? '=' + a.dataset.key : '') : a.dataset && a.dataset.tab ? 'tab ' + a.dataset.tab : a.tagName; });
  // fingers: a list of points, with time between them; the last one may stay on the glass
  const finger = async (page, pts, o) => { o = o || {}; const c = await page.context().newCDPSession(page); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pts[0]] });
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = o.steps || 8; for (let k = 1; k <= n; k++) { await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n }] }); await page.waitForTimeout(16); } if (o.each) await o.each(i); }
    if (!o.stay) await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); return { up: () => c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }) }; };
  // two quick taps in one place, sent `gap` ms apart whether or not the page has finished with the first (a phone does not wait either). Returns how far apart the page saw the two touches (the time each touch really happened)
  const twice = async (page, p, gap) => { const c = await page.context().newCDPSession(page); await page.evaluate(() => { window.__tt = []; if (!window.__ttOn) { window.__ttOn = true; addEventListener('touchstart', e => window.__tt.push([e.timeStamp, performance.now()]), true); } });
    const one = () => [c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] }), c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })];
    const all = one(); await new Promise(r => setTimeout(r, gap)); all.push(...one()); await Promise.all(all); await c.detach(); const t = await page.evaluate(() => window.__tt); return t.length < 2 ? [0, 0] : [Math.round(t[1][0] - t[0][0]), Math.round(t[1][1] - t[1][0])]; };
  // the names and roles a screen reader gets, in reading order
  const axTree = async page => { const c = await page.context().newCDPSession(page); await c.send('Accessibility.enable'); const t = await c.send('Accessibility.getFullAXTree'); await c.detach(); const pr = (n, k) => { const p = (n.properties || []).find(x => x.name === k); return p ? p.value.value : undefined; };
    return t.nodes.filter(n => !n.ignored).map(n => ({ role: n.role && n.role.value, name: (n.name && n.name.value) || '', value: n.value && n.value.value, desc: (n.description && n.description.value) || '', expanded: pr(n, 'expanded'), pressed: pr(n, 'pressed'), checked: pr(n, 'checked'), current: pr(n, 'current'), live: pr(n, 'live'), disabled: pr(n, 'disabled'), valuetext: pr(n, 'valuetext'), level: pr(n, 'level'), id: n.nodeId })); };
  const seedCol = (n, extra) => { const a = extra ? extra.slice() : []; for (let i = 0; a.length < n; i++) a.push({ id: 'sw' + (1000 + i), type: ['fig', 'part', 'set'][i % 3], name: i % 4 ? 'Figure number ' + i : 'A rather long name of a figure that needs two whole lines of its card, number ' + i, category: ['Star Wars', 'Collectible Minifigures', 'City'][i % 3], qty: i === 1 ? 12345 : 1 + i % 3, cond: 'U', price: i % 2 ? 100 + i : null, note: '', addedAt: 1700000000000 + i * 1000, updatedAt: 1700000000000 + i * 1000 }); return a; };
  const seed = (page, col, hist) => page.addInitScript(([c, h]) => { if (!/^http/.test(location.protocol) || sessionStorage.getItem('g-seeded')) return; sessionStorage.setItem('g-seeded', '1'); if (c) localStorage.setItem('mfs.collection', JSON.stringify(c)); if (h) localStorage.setItem('mfs.history', JSON.stringify(h)); }, [col || null, hist || null]);
  const HIST = Array.from({ length: 12 }, (_, i) => ({ at: 1766000000000 + i * 3600000, mode: 'auto', thumb: '', items: [{ id: 'sw' + String(1 + i).padStart(4, '0'), name: i % 3 ? 'Battle Droid ' + i : 'Obi-Wan Kenobi with a Long Name, Dark Brown Cape and Two Faces ' + i, category: 'Star Wars', type: 'fig', score: 0.9 }] }));

  // --- 1. every page and every window, at every size: no sideways scroll, nothing cut off or on top of something else, nothing under the bar or the round button
  // `rest`: the controls that must be free of the bar before anything is scrolled; `okCut`: text that is meant to end in … or to scroll sideways
  const OKCUT = '.schips, .twrow .big, .twrow .sm, .item .nm, .cell .nm, #toastMsg';
  const audit = async (page, tag, o) => { o = o || {};
    const a = await page.evaluate(ok => { const G = window.__G; return { wide: G.wide(), cut: G.cutOff(ok), over: G.overlap() }; }, OKCUT);
    ok('G ' + tag + ': no sideways scroll, nothing sticks out of the screen', a.wide.over <= 0 && a.wide.vv <= 0 && a.wide.inDlg <= 0 && !a.wide.out.length, J(a.wide));
    ok('G ' + tag + ': no text is cut off or sticks out of its button', !a.cut.length, a.cut.join(' ; '));
    ok('G ' + tag + ': no text and no controls on top of each other', !a.over.length, a.over.join(' ; '));
    if (o.rest) { const c = await page.evaluate(s => window.__G.covered(s), o.rest); ok('G ' + tag + ': at rest none of ' + (o.restName || 'the controls') + ' is under the bar or its round button', !c.length, c.join(' ; ')); }
    if (o.end) { const r = await page.evaluate(() => { const y = scrollY; window.scrollTo(0, 1e7); const G = window.__G, b = G.bottom(), c = G.covered(); window.scrollTo(0, y); return { b, c }; });
      ok('G ' + tag + ': scrolled to the end, the last thing on the page is above the round button and nothing to press is covered', r.b.low <= r.b.scan && r.b.scan < r.b.bar && !r.c.length, J(r.b) + ' ' + r.c.join(' ; ')); } };
  // a window: inside the screen, everything in it can be reached, its last button is on the screen after scrolling it
  const dlgFits = async (page, id, tag) => { await page.waitForSelector('#' + id + '[open]'); await page.waitForTimeout(80); await audit(page, tag);
    const d = await page.evaluate(id => { const e = document.getElementById(id), r = e.getBoundingClientRect(), n = Array.from(e.querySelectorAll('a[href], button, input, select, textarea')).filter(x => window.__G.shown2(x)), last = n[n.length - 1]; const y0 = e.scrollTop; last.scrollIntoView({ block: 'nearest' }); const q = last.getBoundingClientRect(), hit = document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2); const o = { box: [r.left, r.top, r.right, r.bottom].map(Math.round).join(), scr: innerWidth + 'x' + innerHeight, in: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, last: window.__G.nm(last), free: !!hit && (hit === last || last.contains(hit) || hit.contains(last)) && q.bottom <= r.bottom + 0.5 }; e.scrollTop = y0; return o; }, id);
    ok('G ' + tag + ': the window is inside the screen and its last control can be brought into view', d.in && d.free, J(d)); };
  const closeDlg = async page => { await calm(page); await page.keyboard.press('Escape'); await page.waitForFunction(() => !document.querySelector('dialog[open]')); await calm(page); };
  const sizes = [['320 light', S320, 'light', 1], ['320 dark', S320, 'dark'], ['390 light', S390, 'light', 1], ['390 dark', S390, 'dark'], ['430 light', S430, 'light'], ['430 dark', S430, 'dark'], ['844x390 light', LAND, 'light', 1], ['1280 light', DESK, 'light', 1], ['1280 dark', DESK, 'dark']];
  const SCTRL = '#formSearch, #sKinds, #sTools';
  for (const [nm, vp, scheme, full] of sizes) {
    const touch = !vp[2], press = async (p, s, n) => { if (touch) await tap(p, s, n); else { await calm(p); await p.locator(s).nth(n || 0).fastClick(); } };
    await part('layout: search, ' + nm, async () => {
      const x = await mkG(vp, { colorScheme: scheme }), p = await x.newPage();
      await seed(p, seedCol(40));
      await go(p); await audit(p, nm + ' 人偶', { rest: SCTRL, restName: 'the search controls', end: true });
      await kind(p, 'set'); await audit(p, nm + ' 套組', { rest: SCTRL, restName: 'the search controls' });
      await kind(p, 'part'); await audit(p, nm + ' 零件', { rest: vp === LAND ? '' : SCTRL, restName: 'the search controls', end: true });      // on its side a phone is 390 px high: two rows of chips and the sort row do not fit above the bar
      // the same page with everything on: a chip in each row, a narrower range, the list instead of the grid
      await calm(p); await press(p, '#sCats .schip[aria-pressed]', 0); await settled(p); await calm(p); await press(p, '#sColors .schip[aria-pressed]', 0); await settled(p); await calm(p);
      await p.focus('#sY0'); for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); await settled(p);
      await press(p, '[data-act="s-view"]'); await p.waitForSelector('.sgrid.list'); await settled(p);
      await audit(p, nm + ' 零件 as a list, with chips and years chosen', { rest: vp === LAND ? '' : SCTRL, restName: 'the search controls', end: true });
      if (full) {
        await kind(p, 'fig'); await audit(p, nm + ' 人偶 as a list', { end: true });
        await p.selectOption('#sSort', 'theme'); await settled(p); await audit(p, nm + ' 人偶 as a list by theme');
        await kind(p, 'set'); await audit(p, nm + ' 套組 as a list');
        await p.fill('#sQ', 'zz9 not there'); await p.waitForSelector('#sResults .empty'); await audit(p, nm + ' nothing found', { end: true });
        await p.fill('#sQ', '75810x'); await p.waitForSelector('#sResults .empty a[href^="#find"]'); await audit(p, nm + ' nothing found for a number');
        await calm(p); await press(p, '[data-act="s-filters"]'); await p.waitForFunction(() => document.querySelector('#sFilters').hidden); await audit(p, nm + ' filters folded away', { rest: SCTRL, restName: 'the search controls' });
      }
    });
    await part('layout: scan page, ' + nm, async () => {
      const x = await mkG(vp, { colorScheme: scheme }), p = await x.newPage();
      await go(p, '#scan'); await p.waitForSelector('.stage-idle');
      const idleRest = await p.evaluate(() => { const b = document.querySelector('.modes').getBoundingClientRect(); return [b.top, b.bottom, document.querySelector('.tabbar a.scan').getBoundingClientRect().top].map(Math.round).join('/'); });
      if (vp !== LAND) await audit(p, nm + ' scan page, idle', { rest: '#view-scan', restName: 'its controls (the 辨識 row ends at ' + idleRest + ')', end: true });
      else await audit(p, nm + ' scan page, idle', { end: true });
      await calm(p); await press(p, '[data-act="cam-start"]'); await p.waitForFunction(() => document.querySelector('#stage').dataset.state === 'live');
      await audit(p, nm + ' scan page, camera on', { rest: '#stage, #liveBar', restName: 'the camera controls', end: true });
      const sh = await at(p, '.shutter'), rb = await at(p, '.tabbar a.scan'); ok('G ' + nm + ' camera on: the shutter is on the screen, clear of the round button', !!sh && sh.b <= rb.y + 0.5, J(sh) + ' ' + J(rb));
      await scanBy(p, () => pick(p)); await audit(p, nm + ' scan result', { end: true });
      if (full) {
        await calm(p); await press(p, '[data-act="crop"]'); await p.waitForSelector('[data-act="crop-cancel"]'); await audit(p, nm + ' choosing a part of the photo', { end: true });
      }
    });
    await part('layout: cards, collection, stats, history, windows, ' + nm, async () => {
      const x = await mkG(vp, { colorScheme: scheme }), p = await x.newPage();
      await seed(p, seedCol(24), HIST);
      await go(p, '#find=sw0585'); await p.waitForSelector('#results .detail .dkv'); await audit(p, nm + ' card of a figure', { end: true });
      if (full) { await go(p, '#find=75810-1'); await p.waitForSelector('#results .detail .dkv'); await audit(p, nm + ' card of a set', { end: true });
        await go(p, '#find=zz99999'); await p.waitForSelector('#resHead'); await p.waitForFunction(() => /查不到|沒有|找不到/.test(document.querySelector('#results').textContent)); await audit(p, nm + ' number that is not there', { end: true }); }
      for (const [h, t, s] of [['#collection', 'collection', '#colList .item'], ['#stats', 'stats', '.tiles'], ['#history', 'history', '.hist li']]) { await go(p, h); await p.waitForSelector(s); await audit(p, nm + ' ' + t, { end: true }); }
      await go(p, '#collection'); await p.waitForSelector('#colList .item'); await calm(p);
      await press(p, '[data-act="settings"]'); await dlgFits(p, 'dlgSettings', nm + ' settings window'); await closeDlg(p);
      await press(p, '#colList [data-act="edit"]'); await dlgFits(p, 'dlgItem', nm + ' edit window'); await closeDlg(p);
      if (full) {
        await press(p, '[data-act="export"]'); await dlgFits(p, 'dlgExport', nm + ' export window'); await calm(p); await press(p, '[data-act="imp-paste"]'); await dlgFits(p, 'dlgPaste', nm + ' paste window'); await closeDlg(p);
        await go(p, '#history'); await p.waitForSelector('[data-act="hist-clear"]'); await p.evaluate(() => document.querySelector('[data-act="hist-clear"]').scrollIntoView({ block: 'center' })); await calm(p); await press(p, '[data-act="hist-clear"]'); await dlgFits(p, 'dlgAsk', nm + ' question window'); await closeDlg(p);
      }
      await go(p, '#search'); await kind(p, 'part'); await calm(p);
      await press(p, '[data-act="s-more"][data-which="cat"]'); await dlgFits(p, 'dlgPick', nm + ' window with all categories'); await closeDlg(p);
      if (full) { await press(p, '[data-act="s-more"][data-which="color"]'); await dlgFits(p, 'dlgPick', nm + ' window with all colours'); await closeDlg(p); }
      await p.fill('#sQ', '3001'); await p.waitForFunction(() => { const c = document.querySelector('#sResults .cell'); return c && c.dataset.id === '3001'; }); await calm(p);
      await press(p, '#sResults .cell', 0); await dlgFits(p, 'dlgPart', nm + ' part window (3001, many colours)'); await closeDlg(p);
      if (full) { await p.fill('#sQ', ''); await settled(p); await kind(p, 'fig'); await calm(p); await press(p, '[data-act="s-more"][data-which="theme"]'); await dlgFits(p, 'dlgPick', nm + ' window with all themes'); await closeDlg(p); }
    });
    if (full) await part('layout: empty pages, ' + nm, async () => {
      const x = await mkG(vp, { colorScheme: scheme }), p = await x.newPage();
      for (const h of ['collection', 'stats', 'history']) { await go(p, '#' + h); await p.waitForSelector('#view-' + h + ' .empty'); await audit(p, nm + ' ' + h + ', empty', { rest: vp === LAND ? '' : '#view-' + h, restName: 'its buttons', end: true }); }
      await go(p); await calm(p); await press(p, '[data-act="s-scope"]'); await p.waitForSelector('#sResults .empty'); await audit(p, nm + ' search, only the (empty) collection', { rest: SCTRL, restName: 'the search controls', end: true });
    });
  }

  // --- 2. the bottom bar
  await part('bottom bar', async () => {
    for (const [nm, vp, scheme] of [['320 light', S320, 'light'], ['390 light', S390, 'light'], ['390 dark', S390, 'dark'], ['430 light', S430, 'light'], ['844x390 light', LAND, 'light'], ['1280 light', DESK, 'light']]) {
      const x = await mkG(vp, { colorScheme: scheme }), p = await x.newPage(); await go(p);
      const b = await p.evaluate(() => { const G = window.__G, a = Array.from(document.querySelectorAll('.tabbar a')), nav = document.querySelector('.tabbar'), s = a[2], cs = getComputedStyle(s), r = a.map(e => G.at(e)), n = G.at(nav);
        return { order: a.map(e => (e.textContent.trim() || '(' + e.getAttribute('aria-label') + ')') + '→' + e.getAttribute('href')).join(' '), tags: a.every(e => e.tagName === 'A' && e.closest('li') && e.closest('nav[aria-label]')), r, n, w: innerWidth, h: innerHeight, round: cs.borderRadius, bg: cs.backgroundColor, accent: getComputedStyle(a[4]).color, cur: a.map(e => e.getAttribute('aria-current') || '-').join(), shadow: cs.boxShadow !== 'none',
          icons: a.map(e => { const i = G.at(e.querySelector('svg')); return i.w + 'x' + i.h; }).join(' '), labels: [0, 1, 3, 4].map(i => { const t = G.ink(a[i].lastChild.nodeType === 3 ? (() => { const g = document.createElement('span'); g.textContent = a[i].lastChild.data; a[i].replaceChild(g, a[i].lastChild); return g; })() : a[i].lastChild); return [t.x, t.r, t.y, t.b]; }),
          safe: getComputedStyle(nav).paddingBottom, hid: a.map(e => e.querySelector('svg').getAttribute('aria-hidden')).join() }; });
      ok('G ' + nm + ' bar: 紀錄 · 統計 · (掃描) · 收藏 · 搜尋, five links in a labelled navigation', b.order === '紀錄→#history 統計→#stats (掃描)→#scan 收藏→#collection 搜尋→#search' && b.tags, b.order);
      ok('G ' + nm + ' bar: spans the screen at its bottom edge, every target at least 44x44', b.n.x === 0 && Math.abs(b.n.r - b.w) < 0.6 && Math.abs(b.n.b - b.h) < 0.6 && b.r.every(q => q.w >= 44 && q.h >= 44), J(b.n) + ' ' + b.r.map(q => q.w + 'x' + q.h).join(' '));
      const s = b.r[2];
      ok('G ' + nm + ' bar: the scan button is a circle of about 64 px (60 to 72) in the accent colour with a shadow, in the middle of the screen, its middle on the top edge of the bar', s.w === s.h && s.w >= 60 && s.w <= 72 && b.round === '50%' && b.bg === b.accent && b.shadow && Math.abs(s.cx - b.w / 2) <= 1 && Math.abs(s.cy - b.n.y) <= 1.5, J(s) + ' bar top ' + b.n.y + ' ' + b.bg);
      ok('G ' + nm + ' bar: no label or icon of the other four is under the round button; labels are on one line and level', b.labels.every((t, i) => (i < 2 ? t[1] <= s.x + 1 : t[0] >= s.r - 1) && Math.abs(t[2] - b.labels[0][2]) < 0.6), J(b.labels));
      ok('G ' + nm + ' bar: exactly 搜尋 is marked as the current page on the start page', b.cur === '-,-,-,-,page', b.cur);
      await x.close();
    }
    const x = await mkG(S390), p = await x.newPage(); await go(p);
    const cur = []; for (const k of ['history', 'stats', 'collection', 'search']) { await calm(p); await tap(p, '.tabbar a[data-tab="' + k + '"]'); await p.waitForFunction(k => !document.querySelector('#view-' + k).hidden, k); cur.push(await p.evaluate(() => Array.from(document.querySelectorAll('.tabbar a[aria-current]')).map(e => e.dataset.tab + '=' + e.getAttribute('aria-current')).join('+') + '/' + document.querySelector('#viewTitle').textContent + '/' + document.title.split('｜')[0])); }
    ok('G bar: a tap opens the page; title, window title and the current mark follow', cur.join(' ') === 'history=page/紀錄/紀錄 stats=page/統計/統計 collection=page/收藏/收藏 search=page/搜尋/搜尋', cur.join(' '));
    // what a screen reader gets
    const t = (await axTree(p)).filter(n => n.role === 'link' && /^(紀錄|統計|掃描|收藏|搜尋)$/.test(n.name));
    ok('G bar, screen reader: five links with those names, the current one marked', t.map(n => n.name + (n.current ? '*' : '')).join() === '紀錄,統計,掃描,收藏,搜尋*' || (t.length === 5 && await p.evaluate(() => document.querySelector('.tabbar a[data-tab="search"]').getAttribute('aria-current')) === 'page'), J(t.map(n => [n.name, n.current])));
  });
  // --- the room for the home indicator: the page's own variable --safe-b stands in for the inset of the phone
  await part('safe area', async () => {
    for (const [nm, vp] of [['320', S320], ['390', S390]]) {
      const x = await mkG(vp), p = await x.newPage(); await seed(p, seedCol(24), HIST);
      for (const h of ['#search', '#scan', '#collection', '#stats', '#history', '#find=sw0585']) {
        await go(p, h); if (/find/.test(h)) await p.waitForSelector('#results .detail .dkv');
        const a = await at(p, '.tabbar'), s0 = await at(p, '.tabbar a.scan'); await p.addStyleTag({ content: ':root{--safe-b:34px !important}' }); await p.waitForTimeout(60);
        const b = await at(p, '.tabbar'), s1 = await at(p, '.tabbar a.scan'), l = await at(p, '.tabbar a[data-tab="history"]'), r = await p.evaluate(() => { window.scrollTo(0, 1e7); return { b: window.__G.bottom(), c: window.__G.covered() }; });
        ok('G ' + nm + ' ' + h + ' with a 34 px inset: the bar grows by it, its links stay above it, the round button moves up with the bar, and the end of the page is still above the button', Math.abs(b.h - a.h - 34) < 0.6 && Math.abs(l.b - (vp[1] - 34)) < 0.6 && Math.abs(s1.y - s0.y + 34) < 0.6 && r.b.low <= r.b.scan && !r.c.length, J([a.h, b.h, l.b, s0.y, s1.y]) + ' ' + J(r.b) + ' ' + r.c.join(' ; '));
      }
      await go(p, '#scan'); await p.addStyleTag({ content: ':root{--safe-b:34px !important}' }); await calm(p); await tap(p, '[data-act="cam-start"]'); await p.waitForFunction(() => document.querySelector('#stage').dataset.state === 'live'); const sh = await at(p, '.shutter'), sb = await at(p, '.tabbar a.scan');
      ok('G ' + nm + ' with a 34 px inset, camera on: the shutter is still above the round button without scrolling', sh.b <= sb.y + 0.5, J(sh) + ' ' + J(sb));
    }
    const css = await (await fetch(URL0)).text(); ok('G the inset is the phone\'s own: --safe-b is env(safe-area-inset-bottom) and the page asks for the whole screen (viewport-fit=cover)', /--safe-b:\s*env\(safe-area-inset-bottom/.test(css) && /viewport-fit=cover/.test(css));
  });

  // --- 3. the search page, element by element
  await part('search page: the elements', async () => {
    for (const [nm, vp, scheme] of [['320', S320, 'light'], ['390', S390, 'light'], ['390 dark', S390, 'dark'], ['430', S430, 'light']]) {
      const x = await mkG(vp, { colorScheme: scheme }), p = await x.newPage(), W = vp[0]; await go(p);
      const e = await p.evaluate(() => { const G = window.__G, q = s => document.querySelector(s), cs = (s, k) => getComputedStyle(typeof s === 'string' ? q(s) : s)[k], tags = Array.from(q('#formSearch').children).map(c => c.tagName.toLowerCase() + (c.dataset.act ? ':' + c.dataset.act : '')).join(' ');
        const words = Array.from(document.querySelectorAll('.skind span')), row = q('#sThemes'), chips = Array.from(row.querySelectorAll('.schip')), sc = q('#sThemes .schips'), cells = Array.from(document.querySelectorAll('#sResults .cell')), first = cells.slice(0, 7).map(c => G.at(c)), hist = Array.from(document.querySelectorAll('#sHist i:not(.z)')), last = G.at(hist[hist.length - 1]);
        return { order: Array.from(q('#view-search').querySelectorAll('#formSearch, #sKinds, #sYearBox, #sThemes, .ssort, #sResults')).map(n => n.id || n.className).join(' > '), title: G.ink('#viewTitle'), gear: G.at('[data-act="settings"]'), pill: G.at('#formSearch'), radius: parseFloat(cs('#formSearch', 'borderTopLeftRadius')), tags, ph: q('#sQ').placeholder, scope: q('[data-act="s-scope"]').textContent.trim(), sc0: G.at('[data-act="s-scope"]'), fil: G.at('[data-act="s-filters"]'), qBox: G.at('#sQ'), div: G.at('.sdiv'), mag: G.at('#formSearch label svg'),
          kinds: words.map(w => ({ t: w.textContent, a: G.ink(w), b: G.at(w), c: getComputedStyle(w).color, u: getComputedStyle(w).borderBottomColor, uw: getComputedStyle(w).borderBottomWidth })), kbox: G.at('#sKinds'), hair: cs('#sKinds', 'borderBottomWidth') + ' ' + cs('#sKinds', 'borderBottomColor'), ink: cs('body', 'color'),
          rng: G.at('#sRange'), track: (() => { const s = getComputedStyle(q('#sRange'), '::before'), r = q('#sRange').getBoundingClientRect(); return { y: r.top + parseFloat(s.top), h: parseFloat(s.height), x: r.left + parseFloat(s.left), r: r.right - parseFloat(s.right) }; })(), last, histN: q('#sHist').children.length, on: hist.every(i => i.classList.contains('on')), yrs: q('#sYears').textContent, yrsH: G.at('#sYears').h, y0: q('#sY0').value + '-' + q('#sY0').min, y1: q('#sY1').value + '-' + q('#sY1').max,
          chips: chips.length, chipT: chips[0].textContent, chipBox: G.at(chips[0].querySelector('.b')), chipHit: G.at(chips[0]), nameFs: parseFloat(getComputedStyle(chips[0].querySelector('.b')).fontSize), nFs: parseFloat(getComputedStyle(chips[0].querySelector('.n')).fontSize), scroll: sc.scrollWidth > sc.clientWidth, sBox: G.at(sc), mask: getComputedStyle(sc).webkitMaskImage || getComputedStyle(sc).maskImage, round: G.at('#sThemes .sround span'), roundHit: G.at('#sThemes .sround'), clr: !!row.querySelector('.clr'), level: chips.every(c => Math.abs(c.getBoundingClientRect().top - chips[0].getBoundingClientRect().top) < 0.5),
          sort: G.at('#sSort'), sortLab: G.ink('.ssort label'), sortCol: [cs('.ssort label', 'color'), cs('#sSort', 'color')].join(' '), sortFs: parseFloat(cs('#sSort', 'fontSize')) - parseFloat(cs('.ssort label', 'fontSize')), sortBorder: cs('#sSort', 'borderTopWidth') + cs('#sSort', 'appearance'), opts: Array.from(q('#sSort').options).map(o => o.text).join(), dir: G.at('[data-act="s-dir"]'), view: G.at('[data-act="s-view"] svg'), viewL: q('[data-act="s-view"]').getAttribute('aria-label'),
          gh: Array.from(q('.sg button').children).map(n => n.tagName.toLowerCase()).join(), ghN: q('.sg .nm').textContent, note: q('.sg .n').textContent, ghFs: parseFloat(cs('.sg .nm', 'fontSize')) - parseFloat(cs('.sg .n', 'fontSize')), chev: G.at('.sg svg'), ghy: G.at('.sg button'), first, cellText: cells.slice(0, 40).every(c => !Array.from(c.querySelectorAll(':not(.own)')).some(n => n.children.length === 0 && n.tagName !== 'svg' && !n.closest('svg') && n.textContent.trim())), named: cells.slice(0, 40).every(c => c.getAttribute('aria-label') && c.title === c.getAttribute('aria-label')), n: cells.length, fit: getComputedStyle(q('.cell .pic img')).objectFit, white: cs('.cell .pic:not(.ph)', 'backgroundColor'), rad: parseFloat(cs('.cell .pic', 'borderTopLeftRadius')), page: q('[data-act="s-page"]') ? q('[data-act="s-page"]').textContent : '', status: q('#sStatus').getClientRects().length ? G.at('.smsg').h : G.at('.smsg') ? G.at('.smsg').h : 0 }; });
      ok('G ' + nm + ': from top to bottom the pill, the kinds, the years, the chips, the sort row, the list', e.order === 'formSearch > sKinds > sYearBox > sThemes > ssort > sResults', e.order);
      ok('G ' + nm + ': the title stands in the middle of the screen, the gear at its right edge', Math.abs(e.title.cx - W / 2) <= 1 && e.gear.r >= W - 24 && e.gear.r <= W - 8 && e.title.r < e.gear.x, J(e.title) + ' ' + J(e.gear));
      ok('G ' + nm + ': one pill with equal margins, round ends, and in it magnifier, box, 目錄 ⇄, a thin divider, the sliders button, in that order and without gaps to miss', e.tags === 'label input button:s-scope span button:s-filters' && Math.abs(e.pill.x - (W - e.pill.r)) < 1 && e.pill.h >= 48 && e.pill.h <= 58 && e.radius >= e.pill.h / 2 - 1 && e.mag.x < e.qBox.x && e.qBox.r <= e.sc0.x + 1 && e.sc0.r <= e.div.x + 1 && e.div.w === 1 && e.div.r <= e.fil.x + 1 && e.fil.r <= e.pill.r, e.tags + ' ' + J(e.pill) + ' r ' + e.radius);
      ok('G ' + nm + ': the box says 搜尋名稱或編號, the button in the pill 目錄; both and the sliders button can be pressed over 44 px', e.ph === '搜尋名稱或編號' && e.scope === '目錄' && [e.qBox, e.sc0, e.fil].every(b => b.h >= 44 && b.w >= 44), [e.ph, e.scope, J(e.qBox), J(e.sc0), J(e.fil)].join(' '));
      const c = e.kinds; ok('G ' + nm + ': 人偶 / 套組 / 零件 spread evenly; the chosen one dark with a thick line exactly under its word, the others grey without one; a hairline under the row', c.map(k => k.t).join() === '人偶,套組,零件' && Math.abs((c[1].a.cx - c[0].a.cx) - (c[2].a.cx - c[1].a.cx)) < 1 && Math.abs(c[1].a.cx - W / 2) < 1 && c[0].c === e.ink && c[0].u === e.ink && parseFloat(c[0].uw) >= 2 && parseFloat(c[0].uw) <= 3 && Math.abs(c[0].b.w - c[0].a.w) < 1.5 && c[1].c !== e.ink && c[1].u === 'rgba(0, 0, 0, 0)' && Math.abs(c[0].b.b - e.kbox.b) < 0.6 && /^1px/.test(e.hair), J(c.map(k => [k.t, k.a.cx, k.b.w, k.c, k.u, k.uw])) + ' ' + e.hair);
      ok('G ' + nm + ': the bars stand on the line of the slider, all coloured while no year is chosen, no year is written, and the room for that line is kept', Math.abs(e.last.b - e.track.y) < 0.6 && e.on && e.yrs === '' && e.yrsH >= 12 && e.y0.split('-')[0] === e.y0.split('-')[1] && e.y1.split('-')[0] === e.y1.split('-')[1] && Math.abs(e.last.cx - e.track.r) < 1.5, J([e.last, e.track, e.yrsH, e.y0, e.y1, e.histN]));
      ok('G ' + nm + ': ten chips, name and a smaller count, on one line that scrolls sideways under a fade; the round search button stays at the right end, level with them, outside the scrolling part', e.chips === 10 && !e.clr && /^\D.*\d(\.\d)?k?$/.test(e.chipT) && e.nFs < e.nameFs && e.scroll && e.level && /gradient/.test(e.mask) && e.round.x >= e.sBox.r - 0.6 && Math.abs(e.round.cy - e.chipBox.cy) < 1 && Math.abs(e.round.r - e.pill.r) <= 3 && Math.abs(e.chipBox.x - e.pill.x) < 1, J([e.chips, e.chipT, e.nameFs, e.nFs, e.sBox, e.round, e.chipBox]));
      ok('G ' + nm + ': chips and round button can be pressed over 44 px', e.chipHit.h >= 44 && e.chipHit.w >= 44 && e.roundHit.w >= 44 && e.roundHit.h >= 44, J([e.chipHit, e.roundHit]));
      ok('G ' + nm + ': 排序 small and muted, the chosen sort larger and dark without a box around it, then the arrow, and the view button at the far right', e.sortLab.r < e.sort.x + 4 && e.sort.r <= e.dir.x + 1 && e.dir.w >= 44 && e.dir.h >= 44 && e.sort.h >= 44 && e.view.r >= e.pill.r - 4 && e.view.r <= e.pill.r + 1 && e.sortFs >= 2 && e.sortCol.split(' rgb')[0] !== 'rgb' + e.sortCol.split(' rgb')[1] && /^0pxnone$/.test(e.sortBorder) && Math.abs(e.sortLab.cy - e.dir.cy) < 3, J([e.sortLab, e.sort, e.dir, e.view, e.sortFs, e.sortBorder]));
      ok('G ' + nm + ': sort choices for figures in the order of the reference, then our own, and no price', e.opts === '年份,主題,零件數,已有零件數,已有零件比例,名稱,編號,出現套組數', e.opts);
      ok('G ' + nm + ': a group starts with a chevron, the year in large type and a small note 前 500 筆，共 … 款', e.gh === 'svg,span,span' && /^\d{4}$/.test(e.ghN) && /^前 500 筆，共 [\d,]+ 款$/.test(e.note) && e.ghFs >= 4 && e.chev.x < e.pill.x && e.ghy.h >= 41, J([e.gh, e.ghN, e.note, e.ghFs, e.chev, e.ghy]));
      const f = e.first, gap = f[1].x - f[0].r; ok('G ' + nm + ': three square tiles to a row with small equal gaps, reaching nearer to the edges than the controls', f.slice(0, 7).every(b => Math.abs(b.w - b.h) < 0.6) && Math.abs(f[1].y - f[0].y) < 0.6 && Math.abs(f[2].y - f[0].y) < 0.6 && f[3].y > f[0].y && f[6].y > f[3].y && gap >= 2 && gap <= 8 && Math.abs(f[3].y - f[0].b - gap) < 0.6 && f[0].x < e.pill.x && f[0].x >= 4 && Math.abs(W - f[2].r - f[0].x) < 1, J(f.slice(0, 4)));
      ok('G ' + nm + ': the tiles show nothing but the picture, on white, slightly rounded, whole (contain); number and name are in the name and the title of the tile', e.cellText && e.named && e.fit === 'contain' && e.white === 'rgb(255, 255, 255)' && e.rad > 0 && e.rad <= 12, J([e.cellText, e.named, e.fit, e.white, e.rad]));
      ok('G ' + nm + ': 500 tiles, then 顯示更多（還有 … 款）; the line for loading and errors takes no room while it is empty', e.n === 500 && /^顯示更多（還有 [\d,]+ 款）$/.test(e.page) && e.status === 0, J([e.n, e.page, e.status]));
      if (nm !== '390 dark') { await kind(p, 'part');
        const r = await p.evaluate(() => { const G = window.__G, q = s => document.querySelector(s); return { cats: G.at('#sCats'), cols: G.at('#sColors'), themes: G.at('#sThemes'), n: [q('#sCats .schips').children.length, q('#sColors .schips').children.length].join(), dot: !!q('#sColors .schips .dot'), any: q('#sColors .schips').textContent, lab: ['#sCats', '#sColors'].map(s => q(s + ' .sround').getAttribute('aria-label')).join(), ly: q('#sYLbl').textContent, opts: Array.from(q('#sSort').options).map(o => o.text).join() }; });
        ok('G ' + nm + ' 零件: two rows, categories and then colours (names only, 不分顏色 for [No Color/Any Color]), each with its own round button; its own sort choices', !r.themes && r.cats && r.cols && r.cols.y >= r.cats.b - 0.5 && r.n === '10,10' && !r.dot && !/No Color/.test(r.any) && r.lab === '搜尋分類,搜尋顏色' && r.ly === '首次出現年份' && r.opts === '年份,分類,顏色數,出現套組數,名稱,編號', J(r));
        await kind(p, 'set'); const so = await p.evaluate(() => Array.from(document.querySelector('#sSort').options).map(o => o.text).join()); ok('G ' + nm + ' 套組: its sort choices', so === '年份,主題,零件數,人偶數,名稱,編號', so); }
      await x.close();
    }
    // columns: three up to 520 px, more above
    const x = await mkG([520, 800, true]), p = await x.newPage(); const cols = [];
    for (const w of [321, 360, 414, 520, 521, 600, 768, 1280]) { await p.setViewportSize({ width: w, height: 800 }); if (!cols.length) await go(p); await p.waitForTimeout(60); cols.push(w + ':' + await p.evaluate(() => { const c = Array.from(document.querySelectorAll('#sResults .cell')), y = c[0].getBoundingClientRect().top; return c.filter(e => Math.abs(e.getBoundingClientRect().top - y) < 1).length; })); }
    ok('G three columns up to 520 px, more above', /^321:3,360:3,414:3,520:3,521:[4-9],600:[4-9],768:[5-9],1280:[5-9]$/.test(cols.join()), cols.join());
  });
  await part('search page: chosen chips, folded filters, the list', async () => {
    const x = await mkG(S390), p = await x.newPage(); const ids = []; await go(p); ids.push(...await p.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 2).map(c => c.dataset.id)));
    await p.evaluate(ids => localStorage.setItem('mfs.collection', JSON.stringify([{ id: ids[0], type: 'fig', name: 'x', qty: 2, cond: 'U' }, { id: ids[1], type: 'fig', name: 'y', qty: 12345, cond: 'U' }])), ids); await go(p, '#search');
    const own = await p.evaluate(() => { const G = window.__G, c = Array.from(document.querySelectorAll('#sResults .cell')), b = c.slice(0, 2).map(e => e.querySelector('.own')); return { t: b.map(e => e && e.textContent).join(), in: b.every((e, i) => { const r = G.at(e), q = G.at(c[i]); return r.r <= q.r && r.y >= q.y && r.x >= q.x && r.cy < q.cy && r.cx > q.cx - 1; }), round: G.at(b[0]), none: c.slice(2, 30).some(e => e.querySelector('.own')), name: c[0].getAttribute('aria-label') }; });
    ok('G a tile of something in the collection carries its number on the upper right corner, five digits stay inside the tile, and the name says it', own.t === '2,12345' && own.in && !own.none && own.round.h >= 20 && /，收藏裡有 2 個$/.test(own.name), J(own));
    const before = await p.evaluate(() => window.__G.at('#sThemes')); await calm(p); await tap(p, '#sThemes .schip', 0); await settled(p);
    const c1 = await p.evaluate(() => { const G = window.__G, c = Array.from(document.querySelectorAll('#sThemes .schip')); return { first: c[0].textContent + '/' + c[0].dataset.act, row: G.at('#sThemes'), on: getComputedStyle(c[1].querySelector('.b')).backgroundColor, accent: getComputedStyle(document.querySelector('.tabbar a[data-tab="search"]')).color, pr: c.map(e => e.getAttribute('aria-pressed')).join(), hit: G.at(c[0]) }; });
    ok('G a chosen chip is filled with the accent colour; the row then starts with 清除, and keeps its place and height', c1.first === '清除/s-clear' && c1.on === c1.accent && c1.pr === ',true,false,false,false,false,false,false,false,false,false' && J(c1.row) === J(before) && c1.hit.w >= 44 && c1.hit.h >= 44, J(c1));
    await calm(p); await tap(p, '[data-act="s-filters"]'); await p.waitForFunction(() => document.querySelector('#sFilters').hidden);
    const fold = await p.evaluate(() => { const G = window.__G, d = document.querySelector('.sdot'), b = document.querySelector('[data-act="s-filters"]'); return { dot: G.at(d), btn: G.at(b), exp: b.getAttribute('aria-expanded'), ctl: b.getAttribute('aria-controls'), gone: !document.querySelector('#sThemes').getClientRects().length && !document.querySelector('#sRange').getClientRects().length, sort: !!G.at('#sSort') }; });
    ok('G folded away with a filter on: years and chips are gone, the sort row stays, the button says so and carries a small dot inside its circle', fold.gone && fold.sort && fold.exp === 'false' && fold.ctl === 'sFilters' && !!fold.dot && fold.dot.w >= 7 && fold.dot.w <= 12 && fold.dot.x > fold.btn.x && fold.dot.r <= fold.btn.r && fold.dot.y >= fold.btn.y, J(fold));
    await calm(p); await tap(p, '[data-act="s-filters"]'); await p.waitForFunction(() => !document.querySelector('#sFilters').hidden); await calm(p); await tap(p, '.schip.clr'); await settled(p);
    const c2 = await p.evaluate(() => ({ n: document.querySelectorAll('#sThemes .schip').length, clr: !!document.querySelector('.schip.clr'), dot: !!document.querySelector('.sdot').getClientRects().length, note: document.querySelector('.sg .n').textContent })); ok('G 清除 takes the choice away and disappears', c2.n === 10 && !c2.clr && !c2.dot && /^前 500 筆/.test(c2.note), J(c2));
    await calm(p); await tap(p, '[data-act="s-view"]'); await p.waitForSelector('.sgrid.list'); await settled(p);
    const L = await p.evaluate(() => { const G = window.__G, c = Array.from(document.querySelectorAll('#sResults .cell')).slice(0, 12), one = c.map(e => ({ r: G.at(e), t: G.at(e.querySelector('.thumb')), nm: G.at(e.querySelector('.nm')), id: e.querySelector('.mono').textContent === e.dataset.id, sub: e.querySelector('.sub').textContent, ct: e.querySelector('.ct').textContent, own: G.at(e.querySelector('.own')) })); return { one, v: document.querySelector('[data-act="s-view"]').getAttribute('aria-label') }; });
    ok('G the list: one row for each, at least 44 px high, with a small picture, the name, the number, year・theme and the count at the right', L.one.every((o, i) => o.r.h >= 44 && o.t.w === 56 && o.t.h === 56 && o.nm.x > o.t.r && o.id && /・\d{4}・\S/.test(o.sub) && (!i || o.r.y >= L.one[i - 1].r.b - 0.5)) && L.one.some(o => /^\d+ 個零件$/.test(o.ct)) && L.v === '改用格狀顯示', J(L.one.slice(0, 2)) + ' ' + L.v);
    ok('G the list: the number of a thing in the collection sits on its small picture, not on the name, also with five digits', L.one.slice(0, 2).every(o => o.own && o.own.r <= o.nm.x + 0.5 && o.own.x >= 0), J(L.one.slice(0, 2).map(o => [o.own, o.nm.x])));
    await p.fill('#sQ', 'zz9 not there'); await p.waitForSelector('#sResults .empty'); const e1 = await p.evaluate(() => { const G = window.__G, b = document.querySelector('#sResults .empty'); return { t: b.textContent, r: G.at(b), c: G.ink(b.querySelector('h2')).cx, act: Array.from(b.querySelectorAll('.btn')).map(e => e.textContent + ' ' + G.at(e).h).join() }; });
    ok('G nothing found: a short text in the middle and 清除篩選 to press', /找不到符合的人偶/.test(e1.t) && Math.abs(e1.c - 195) < 2 && /清除篩選 44/.test(e1.act), J(e1));
  });

  // --- 4. nothing moves when pictures or lists arrive
  const PLACES = ['#formSearch', '#sKinds', '#sRange', '.srow:not([hidden])', '.ssort', '.sg', '.sgrid .cell', '.sgrid .cell:nth-child(4)', '.sgrid .cell:nth-child(12)'];
  const places = page => page.evaluate(l => l.map(s => { const r = window.__G.at(s); return r ? [r.x, r.y, r.w, r.h].join('/') : '-'; }).join(' '), PLACES);
  // every place an element had while something was going on, frame by frame
  const track = (page, sels) => page.evaluate(l => { window.__trk = l.map(() => []); const step = () => { l.forEach((s, i) => { const r = window.__G.at(s), v = r ? r.x + '/' + r.y : '-', a = window.__trk[i]; if (a[a.length - 1] !== v) a.push(v); }); window.__trkRaf = requestAnimationFrame(step); }; step(); }, sels);
  const tracked = page => page.evaluate(() => { cancelAnimationFrame(window.__trkRaf); return window.__trk.map(a => a.join(' → ')); });
  await part('nothing moves: pictures', async () => {
    for (const [nm, vp] of [['320', S320], ['390', S390], ['1280', DESK]]) {
      const x = await mkG(vp), p = await x.newPage(); hold.pics = /./; await go(p); await p.waitForTimeout(300);
      const a = await places(p), h0 = await p.evaluate(() => document.documentElement.scrollHeight); letGo(); await p.waitForFunction(() => { const i = Array.from(document.querySelectorAll('#sResults img')).slice(0, 6); return i.length && i.every(e => e.complete && e.naturalWidth); }); await p.waitForTimeout(200);
      const b = await places(p), h1 = await p.evaluate(() => document.documentElement.scrollHeight);
      ok('G ' + nm + ' grid: pictures that arrive late move nothing, whatever their shape', a === b && h0 === h1 && !/ - /.test(a), a + ' ' + h0 + ' | ' + b + ' ' + h1);
      hold.pics = /./; await calm(p); await tap(p, '[data-act="s-view"]'); await p.waitForSelector('.sgrid.list'); await kind(p, 'set'); const c = await places(p); letGo(); await p.waitForTimeout(500); const d = await places(p);
      ok('G ' + nm + ' list: the same', c === d, c + ' | ' + d); await x.close();
    }
    const x = await mkG(S390), p = await x.newPage(); hold.fail = /./; await go(p); const a = await places(p); await p.waitForTimeout(600); const b = await places(p), ph = await p.evaluate(() => document.querySelectorAll('#sResults .cell .pic.ph').length);
    ok('G pictures that cannot be loaded turn into the placeholder without moving anything', a === b && ph >= 6, a + ' | ' + b + ' ' + ph);
  });
  await part('nothing moves: lists', async () => {
    for (const [nm, vp] of [['320', S320], ['390', S390]]) {
      const x = await mkG(vp), p = await x.newPage(); hold.data = /index\.json$/;
      await p.goto(URL0); await p.waitForFunction(() => /讀取/.test(document.querySelector('#sStatus').textContent)); const top = ['#viewTitle', '#formSearch', '#sKinds', '#sQ', '[data-act="s-filters"]', '.tabbar']; await track(p, top);
      hold.data = /fig-/; hold.waiting.splice(0).forEach(f => f()); await p.waitForFunction(() => document.querySelector('#sThemes .schip')); await p.waitForTimeout(100); const w = await p.evaluate(() => document.querySelector('#sResults').getBoundingClientRect().top), ctl = ['#sRange', '#sThemes', '.ssort']; const t0 = await tracked(p); await track(p, ctl); letGo(); await settled(p); await p.waitForTimeout(200); const t1 = await tracked(p);
      ok('G ' + nm + ': title, pill, kinds and bar stay where they are while the page\'s lists are read', t0.every(s => !/→/.test(s)), t0.join(' ; '));
      ok('G ' + nm + ': years, chips and sort row stay where they are when the first list arrives', t1.every(s => !/→/.test(s) && s !== '-'), t1.join(' ; ') + ' ' + w);
      // 顯示更多 needs the next year's file: what is on the screen stays, also when the file comes late
      await p.evaluate(() => document.querySelector('[data-act="s-page"]').scrollIntoView({ block: 'center' })); await calm(p); hold.data = /browse\/fig-/; const lastCell = await p.evaluate(() => { const c = document.querySelectorAll('#sResults .cell'); return c.length; });
      await p.evaluate(n => { const c = document.querySelectorAll('#sResults .cell'); c[n - 1].id = 'gLast'; c[n - 4].id = 'gLast4'; }, lastCell); await track(p, ['#gLast', '#gLast4', '.tabbar']); await tap(p, '[data-act="s-page"]'); await p.waitForTimeout(250); letGo(); await settled(p); await p.waitForTimeout(400); const t2 = await tracked(p), n2 = await p.evaluate(() => document.querySelectorAll('#sResults .cell').length);
      ok('G ' + nm + ': 顯示更多 puts the new tiles below; the tiles already there do not move', n2 === lastCell + 500 && t2.every(s => !/→/.test(s)), n2 + ' ' + t2.join(' ; '));
      // another kind: the head of the page keeps its places (parts have one row of chips more)
      await p.evaluate(() => window.scrollTo(0, 0)); hold.data = /browse\/set-/; await track(p, ['#formSearch', '#sKinds', '#sRange', '#sThemes', '.ssort', '.tabbar']); await calm(p); await tap(p, 'input[name="skind"][value="set"]'); await p.waitForTimeout(250); letGo(); await settled(p); await p.waitForTimeout(150); const t3 = await tracked(p);
      ok('G ' + nm + ': from 人偶 to 套組 nothing above the list moves', t3.every(s => !/→/.test(s)), t3.join(' ; '));
      // choosing years writes them in the room that is kept for them
      await p.focus('#sY0'); await track(p, ['#sThemes', '.ssort', '#sRange']); await p.keyboard.press('ArrowRight'); await p.waitForFunction(() => /–/.test(document.querySelector('#sYears').textContent)); await settled(p); await p.waitForTimeout(100); const t4 = await tracked(p), y = await p.evaluate(() => [window.__G.ink('#sYears'), window.__G.at('#sRange'), window.__G.at('#sThemes')]);
      ok('G ' + nm + ': the chosen years appear small under the right end of the slider and push nothing away', t4.every(s => !/→/.test(s)) && y[0].y >= y[1].b - 6 && y[0].b <= y[2].y + 2 && y[0].r <= y[1].r + 0.5 && y[0].x > vp[0] / 2, t4.join(' ; ') + ' ' + J(y));
      await x.close();
    }
    // the line 讀取目錄資料 n／m… stands above the list only while lists are read: how far the list is pushed by it, and that a finger is not led astray meanwhile
    const x = await mkG(S390), p = await x.newPage(); await go(p); hold.data = /browse\/fig-20(0|1)/; const sel = ['.ssort', '#sResults']; await track(p, sel); await p.fill('#sQ', 'droid'); await p.waitForFunction(() => /讀取目錄資料 \d+／\d+/.test(document.querySelector('#sStatus').textContent)); await p.waitForTimeout(100); letGo(); await p.waitForFunction(() => !document.querySelector('#sStatus').textContent); await settled(p); const t = await tracked(p), ys = t[1].split(' → ').map(v => +v.split('/')[1]);
    ok('G while all lists are read for a word that was typed, the controls stay; the list itself moves by no more than one line of text (30 px) and comes back', !/→/.test(t[0]) && Math.max(...ys) - Math.min(...ys) <= 30 && ys[0] === ys[ys.length - 1], t.join(' ; '));
  });

  // --- 5. fingers: the years
  await part('touch: the years', async () => {
    for (const [nm, vp] of [['320', S320], ['390', S390], ['430', S430]]) {
      const x = await mkG(vp), p = await x.newPage(); await go(p);
      const yrs = () => p.evaluate(() => { const q = s => document.querySelector(s); return [+q('#sY0').value, +q('#sY1').value, q('#sYears').textContent, +q('#sY0').min, +q('#sY0').max]; });
      const pt = i => p.evaluate(i => { const e = document.querySelector(i ? '#sY1' : '#sY0'), r = e.getBoundingClientRect(), f = (e.value - e.min) / (e.max - e.min); return { x: r.left + 9 + (r.width - 18) * f, y: r.top + r.height / 2 }; }, i);
      const bars = () => p.evaluate(() => { const a = Array.from(document.querySelectorAll('#sHist i')), on = a.map((e, i) => e.classList.contains('on') ? i : -1).filter(i => i >= 0); return on[0] + '-' + on[on.length - 1]; });
      const [lo, , , min, max] = await yrs(), a = await pt(0), b = await pt(1);
      const rng = await at(p, '#sRange'); ok('G ' + nm + ': the strip of the years is at least 44 px high; there is nothing else to hit by mistake under the handles', rng.h >= 44, J(rng));
      let during = '', drawn = 0; await p.evaluate(() => { window.__dr = 0; new MutationObserver(() => window.__dr++).observe(document.querySelector('#sResults'), { childList: true }); });
      await finger(p, [{ x: a.x, y: a.y }, { x: (a.x + b.x) / 2, y: a.y + 3 }], { each: async () => { during = (await yrs())[2]; drawn = await p.evaluate(() => window.__dr); } }); await settled(p); const y1 = await yrs();
      ok('G ' + nm + ': the left handle follows the finger to the middle; the years are written while it moves, the list is drawn once it is let go', y1[0] > min + 5 && y1[0] < max - 5 && y1[1] === max && during === y1[2] && drawn === 0 && await bars() === (y1[0] - min) + '-' + (max - min), J(y1) + ' during ' + during + ' drawn ' + drawn + ' bars ' + await bars());
      const grp = await p.evaluate(() => Array.from(document.querySelectorAll('.sg .nm')).map(e => e.textContent).join()); await p.waitForTimeout(100);
      // crossing: the right handle is dragged far past the left one and stops on it
      const b1 = await pt(1); await finger(p, [b1, { x: a.x + 2, y: b1.y }], { steps: 14 }); await settled(p); const y2 = await yrs(); const same = await pt(0);
      ok('G ' + nm + ': dragged past the left handle, the right one stops at it: one year is left, and it is written as one year', y2[0] === y1[0] && y2[1] === y1[0] && y2[2] === String(y1[0]), J(y2) + ' was ' + grp.slice(0, 20));
      // both handles in one place: they can be pulled apart to either side
      await finger(p, [same, { x: same.x + 60, y: same.y }]); await settled(p); const y3 = await yrs(); const m3 = await pt(0); await finger(p, [await pt(1), { x: m3.x, y: m3.y }], { steps: 14 }); await settled(p); const s2 = await pt(0); await finger(p, [s2, { x: s2.x - 60, y: s2.y }]); await settled(p); const y4 = await yrs();
      ok('G ' + nm + ': two handles on top of each other come apart to the side the finger goes', y3[0] === y1[0] && y3[1] > y1[0] && y4[0] < y1[0] && y4[1] === y1[0], J([y3, y4]));
      // a finger that starts on the strip and goes up or down scrolls the page
      await p.evaluate(() => window.scrollTo(0, 0)); const q0 = await yrs(), m = await pt(1); await p.evaluate(() => { window.__dr = 0; }); await finger(p, [{ x: m.x + 40, y: m.y }, { x: m.x + 44, y: 20 }], { steps: 12 }); await p.waitForTimeout(500); const q1 = await yrs(), sy = await p.evaluate(() => scrollY), n1 = await p.evaluate(() => window.__dr);
      ok('G ' + nm + ': a finger that starts on the strip and goes up scrolls the page; the years stay, and the list is not drawn again', sy > 60 && J(q0) === J(q1) && n1 === 0, sy + ' ' + J(q0) + J(q1) + ' drawn ' + n1);
      await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
      // to both ends: no year chosen, the text goes away
      const l = await pt(0); await finger(p, [l, { x: 2, y: l.y }], { steps: 14 }); await settled(p); const r = await pt(1); await finger(p, [r, { x: vp[0] - 2, y: r.y }], { steps: 14 }); await settled(p); const y5 = await yrs();
      ok('G ' + nm + ': pulled out to the edges of the screen both handles are at the ends again and no years are written', y5[0] === min && y5[1] === max && y5[2] === '' && lo === min, J(y5));
      await x.close();
    }
  });
  await part('touch: the chips', async () => {
    const x = await mkG(S390), p = await x.newPage(); await go(p); await kind(p, 'part');
    const sc = () => p.evaluate(() => [Math.round(document.querySelector('#sCats .schips').scrollLeft), Math.round(document.querySelector('#sColors .schips').scrollLeft), Math.round(scrollY)]);
    const r = await at(p, '#sCats .schips'), rb = J(await at(p, '#sCats .sround')); await calm(p); await finger(p, [{ x: 300, y: r.cy }, { x: 60, y: r.cy + 2 }], { steps: 12 }); await p.waitForTimeout(600); const s1 = await sc(), st = await p.evaluate(() => document.querySelectorAll('.schip[aria-pressed="true"]').length);
    ok('G a finger that goes sideways over the chips scrolls their row only, chooses none, and the round button stays', s1[0] > 120 && s1[1] === 0 && s1[2] === 0 && st === 0 && J(await at(p, '#sCats .sround')) === rb, J(s1) + ' chosen ' + st);
    // the chip under the finger after a choice made in a scrolled row
    const v = await p.evaluate(() => { const sc = document.querySelector('#sCats .schips').getBoundingClientRect(), c = Array.from(document.querySelectorAll('#sCats .schip')).find(e => { const q = e.getBoundingClientRect(); const m = (q.left + q.right) / 2; return m > sc.left + 30 && m < sc.right - 40; }); const q = c.getBoundingClientRect(); return { key: c.dataset.key, x: Math.round((q.left + q.right) / 2), y: Math.round((q.top + q.bottom) / 2) }; });
    await calm(p); await tapAt(p, v); await settled(p); const w = await p.evaluate(v => { const e = Array.from(document.querySelectorAll('#sCats .schip')).find(c => c.dataset.key === v.key), q = e.getBoundingClientRect(), h = document.elementFromPoint(v.x, v.y).closest('.schip'); return { on: e.getAttribute('aria-pressed'), moved: Math.round((q.left + q.right) / 2 - v.x), under: h ? h.dataset.key || h.dataset.act : 'none' }; }, v);
    ok('G choosing a chip in a scrolled row: it is chosen and stays in view', w.on === 'true' && v.x + w.moved < r.r && v.x + w.moved > r.x, J(v) + ' ' + J(w));
    const v2 = await p.evaluate(k => { const q = Array.from(document.querySelectorAll('#sCats .schip')).find(c => c.dataset.key === k).getBoundingClientRect(); return { x: Math.round((q.left + q.right) / 2), y: Math.round((q.top + q.bottom) / 2) }; }, v.key);
    await calm(p); await tapAt(p, v2); await settled(p); const n = await p.evaluate(() => document.querySelectorAll('.schip[aria-pressed="true"]').length); ok('G pressing it again takes the choice away', n === 0, n);
    await p.evaluate(() => { document.querySelector('#sCats .schips').scrollLeft = 1e5; }); await p.waitForTimeout(80); const e = await p.evaluate(() => { const s = document.querySelector('#sCats .schips'), c = Array.from(s.children).pop().querySelector('.b').getBoundingClientRect(), b = s.getBoundingClientRect(); return [Math.round(c.right), Math.round(b.right)]; });
    ok('G scrolled to its end the last chip is clear of the fade (30 px)', e[1] - e[0] >= 29, J(e));
  });

  // 清除 comes in at the front of the row when the first chip is chosen: whoever presses the same place again, now calmly, wants the choice back out and must not choose the neighbour
  await part('touch: a chip pressed again in the same place', async () => {
    const x = await mkG(S390), p = await x.newPage(), out = []; await go(p);
    const chosen = () => p.evaluate(() => Array.from(document.querySelectorAll('.schip[aria-pressed="true"]')).map(c => c.dataset.key).join('+'));
    for (const [i, scroll] of [[0, 0], [1, 0], [2, 0], [4, 420], [6, 760]]) {      // (at 300 and 500 less than 20 px of those two chips is on the screen, so they were passed over and four tries could never be reached)
      const v = await p.evaluate(([i, s]) => { document.querySelector('#sThemes .schips').scrollLeft = s; const e = document.querySelectorAll('#sThemes .schip[aria-pressed]')[i], sc = document.querySelector('#sThemes .schips').getBoundingClientRect(), q = e.getBoundingClientRect(), l = Math.max(q.left, sc.left + 20), r = Math.min(q.right, sc.right - 30); return r - l < 20 ? null : { key: e.dataset.key, x: Math.round((l + r) / 2), y: Math.round((q.top + q.bottom) / 2) }; }, [i, scroll]);
      if (!v) continue; await calm(p); await tapAt(p, v); await settled(p); await p.waitForTimeout(600); const one = await chosen(); await tapAt(p, v); await settled(p); await p.waitForTimeout(100); const two = await chosen();
      out.push([v.key + '@' + scroll, one === v.key, two === '' || two === v.key ? 'fine' : 'now ' + two]); await p.evaluate(() => { const c = document.querySelector('.schip.clr'); if (c) c.click(); }); await calm(p); await p.evaluate(() => { const c = document.querySelector('.schip.clr'); if (c) c.click(); }); await calm(p);
    }
    ok('G a chip pressed, and half a second later pressed again in the same place: never a neighbour is chosen', out.length === 5 && out.every(o => o[1] && o[2] === 'fine'), J(out));
  });

  // --- 6. double taps: the state after two quick taps is the state after one
  await part('double taps', async () => {
    const x = await mkG(S390), p = await x.newPage(); await p.addInitScript(() => { if (/^http/.test(location.protocol) && sessionStorage.getItem('g-own')) localStorage.setItem('mfs.collection', sessionStorage.getItem('g-own')); });
    await go(p); const ids = await p.evaluate(() => Array.from(document.querySelectorAll('#sResults .cell')).slice(3, 7).map(c => c.dataset.id));
    await p.evaluate(ids => sessionStorage.setItem('g-own', JSON.stringify(ids.map((id, i) => ({ id, type: 'fig', name: 'n' + i, qty: 1, cond: 'U' })))), ids);
    const cell = n => async () => mid(p, '#sResults .cell', n), sel = (s, n) => () => mid(p, s, n);
    // each: a name, how to get ready, where to press, and what the first press must have done
    const list = [
      ['kind 套組', null, sel('input[name="skind"][value="set"]'), /kind=set/], ['kind 零件', null, sel('input[name="skind"][value="part"]'), /kind=part/],
      ['a theme chip', null, sel('#sThemes .schip', 1), /chips=theme:/], ['a chip in a scrolled row', () => p.evaluate(() => { document.querySelector('#sThemes .schips').scrollLeft = 320; }), sel('#sThemes .schip', 4), /chips=theme:/],
      ['清除', async () => { await calm(p); await tap(p, '#sThemes .schip', 1); await settled(p); }, sel('.schip.clr'), /chips= /], ['a category chip', () => kind(p, 'part'), sel('#sCats .schip', 1), /chips=cat:/], ['a colour chip', () => kind(p, 'part'), sel('#sColors .schip', 1), /chips=color:/],
      ['sort direction', null, sel('[data-act="s-dir"]'), /由舊到新/], ['view switch', null, sel('[data-act="s-view"]'), /改用格狀顯示/], ['目錄 ⇄ 收藏', null, sel('[data-act="s-scope"]'), /scope=true/], ['the filters button', null, sel('[data-act="s-filters"]'), /filters=false/],
      ['a group header', null, sel('.sg button'), /\d{4}\(shut\)/], ['a group header further down', async () => { await kind(p, 'set'); await p.waitForFunction(() => document.querySelectorAll('.sg').length > 1); await calm(p); await p.evaluate(() => document.querySelectorAll('.sg')[1].scrollIntoView({ block: 'center' })); }, sel('.sg button', 1), /\(shut\)/],
      ['顯示更多', () => p.evaluate(() => document.querySelector('[data-act="s-page"]').scrollIntoView({ block: 'center' })), sel('[data-act="s-page"]'), /cells=1000/],
      ['a figure', null, cell(4), /^#find=.*view-scan/], ['a part', () => kind(p, 'part'), cell(4), /dlg=dlgPart/], ['round search button', null, sel('#sThemes .sround'), /dlg=dlgPick/], ['settings', null, sel('[data-act="settings"]'), /dlg=dlgSettings/],
      ['完成 in the window with all themes', async () => { await calm(p); await tap(p, '#sThemes .sround'); await p.waitForSelector('#dlgPick[open]'); }, sel('#dlgPick .btn.primary'), /dlg= /], ['關閉 in the part window', async () => { await kind(p, 'part'); await calm(p); await tap(p, '#sResults .cell', 1); await p.waitForSelector('#dlgPart[open]'); }, sel('#dlgPart [data-act="close-dlg"]'), /dlg= /],
      ['beside the part window', async () => { await kind(p, 'part'); await calm(p); await tap(p, '#sResults .cell', 1); await p.waitForSelector('#dlgPart[open]'); await p.waitForTimeout(100); }, () => p.evaluate(() => { const r = document.querySelector('#dlgPart').getBoundingClientRect(); return { x: 195, y: Math.round(r.top > 20 ? r.top / 2 : (r.bottom + innerHeight) / 2) }; }), /dlg= /],
      ['加入收藏 in the part window', async () => { await kind(p, 'part'); await calm(p); await tap(p, '#sResults .cell', 1); await p.waitForSelector('#dlgPart[open]'); await p.evaluate(() => document.querySelector('[data-act="part-add"]').scrollIntoView({ block: 'center' })); }, sel('[data-act="part-add"]'), /dlg= .*own=[1-9]/],
      ['清除篩選 when nothing is found', async () => { await p.fill('#sQ', 'zz9 not there'); await p.waitForSelector('#sResults .empty'); }, sel('#sResults [data-act="s-clear"]'), /q= \|/],
      ['bar: 收藏', null, sel('.tabbar a[data-tab="collection"]'), /view-collection/], ['bar: 搜尋 from 收藏', async () => { await calm(p); await tap(p, '.tabbar a[data-tab="collection"]'); await p.waitForSelector('#colList .item'); }, sel('.tabbar a[data-tab="search"]'), /view-search/] ];
    for (const [name, ready, where, want] of list) {
      // the last time the page is kept busy for 450 ms by the first tap, as a slow phone is that has to read and sort all lists: the second tap happened 120 ms after the first all the same
      const res = []; let seen = '';
      for (const [gap, busy] of [[0], [260], [120, 450]]) { hold.data = null; await go(p, '#search'); if (ready) await ready(); await calm(p); const at0 = await where(); if (!at0) { res.push('nothing to press'); break; }
        if (busy) await p.evaluate(ms => { addEventListener('click', () => { const t0 = performance.now(); while (performance.now() - t0 < ms); }, { once: true }); }, busy);
        if (gap) { const t = await twice(p, at0, gap); seen += ' [' + t[0] + ' ms apart, the second handled ' + t[1] + ' ms late]'; } else await tapAt(p, at0); await p.waitForTimeout(busy ? 900 : 550); if (/view-search/.test(await state(p))) await settled(p); res.push((await state(p)).replace(/card=.*? \|/, 'card |')); }
      const why = ['', 'after 260 ms', 'after 120 ms on a page kept busy'].filter((w, i) => i && res[i] !== res[0]);
      ok('G two quick taps on ' + name + ' do what one does', want.test(res[0]) && res.length === 3 && !why.length, (why.length ? 'not ' + why.join(', ') + ' — ' + [...new Set(res)].join('  ≠  ').slice(0, 1200) : res[0].slice(0, 300)) + seen);
    }
  });
  await part('a tap while the list is being replaced', async () => {
    const x = await mkG(S390), p = await x.newPage();
    for (const [name, act] of [['the word that was typed takes effect', async () => { await p.fill('#sQ', 'droid'); }], ['the chosen years take effect', async () => { await p.focus('#sY1'); await p.keyboard.press('ArrowLeft'); }]]) {
      await go(p, '#search'); hold.data = /browse\/fig-/; const pt = await mid(p, '#sResults .cell', 4); await p.evaluate(() => { const f = document.querySelector('#sResults .cell').dataset.id; window.__swap = 0; new MutationObserver(() => { const c = document.querySelector('#sResults .cell'); if (!window.__swap && c && c.dataset.id !== f) window.__swap = performance.now(); }).observe(document.querySelector('#sResults'), { childList: true, subtree: true }); });
      await act(); await p.waitForTimeout(400); letGo(); await p.waitForFunction(() => window.__swap); await tapAt(p, pt); const dt = await p.evaluate(() => Math.round(performance.now() - window.__swap)); await p.waitForTimeout(500);
      const s1 = await state(p); if (dt < 330) ok('G ' + name + ' just as a tile is pressed: the tile that came under the finger does not open', /^#search \| view-search/.test(s1), 'tap ' + dt + ' ms after the change, ' + s1.slice(0, 60)); else ok('G ' + name + ': the tap came in time to be tried', false, dt + ' ms');
      await tapAt(p, pt); await p.waitForTimeout(500); ok('G ' + name + ': a moment later the same tile opens', /^#find=.*view-scan/.test(await state(p)), (await state(p)).slice(0, 60));
    }
    // tiles that keep coming in below (one year after the other) do not make the ones on the screen deaf
    await go(p, '#search'); await p.evaluate(() => document.querySelector('[data-act="s-page"]').click()); await calm(p); await p.evaluate(() => { window.scrollTo(0, 0); }); hold.data = /browse\/fig-/; await p.evaluate(() => document.querySelector('[data-act="s-page"]').click()); await calm(p); const pt = await mid(p, '#sResults .cell', 4); letGo(); await p.waitForTimeout(60); await tapAt(p, pt); await p.waitForTimeout(400);
    ok('G while more years arrive at the end of the list a tile on the screen still opens', /^#find=/.test(await state(p)), (await state(p)).slice(0, 60));
  });

  // --- 7. the scan button
  const camS = page => page.evaluate(() => ({ view: (Array.from(document.querySelectorAll('main > section')).find(s => !s.hidden) || {}).id, hash: location.hash, stage: document.querySelector('#stage').dataset.state, asked: window.__G.cam, live: !!(document.querySelector('#video').srcObject), msg: document.querySelector('#camMsg').hidden ? '' : document.querySelector('#camMsg').textContent, card: !!document.querySelector('#results .match, #resHead') }));
  const live = page => page.waitForFunction(() => document.querySelector('#stage').dataset.state === 'live').then(() => true, () => false);
  await part('scan button: from every page', async () => {
    for (const [nm, vp] of [['320', S320], ['390', S390], ['844x390', LAND], ['1280', DESK]]) {
      const x = await mkG(vp), p = await x.newPage(); p.setDefaultTimeout(5000); await seed(p, seedCol(24), HIST); const got = [];
      for (const h of ['#search', '#collection', '#stats', '#history', '#scan']) { await go(p, h); await calm(p); await p.evaluate(() => window.scrollTo(0, 300)); await tap(p, '.tabbar a.scan'); const on = await live(p), s = await camS(p), sh = await at(p, '.shutter'), b = await at(p, '.tabbar a.scan'); got.push([h, on && s.view === 'view-scan' && s.hash === '#scan' && s.asked === 1 && !!sh && sh.b <= b.y + 0.5 && sh.y >= 0, s.asked, s.stage]); }
      ok('G ' + nm + ': one press of the round button on any page ends at the viewfinder, the camera asked for once, the shutter on the screen', got.every(g => g[1]), J(got)); await x.close();
    }
  });
  await part('scan button: pressed twice, and with something on the scan page', async () => {
    const x = await mkG(S390), p = await x.newPage(); p.setDefaultTimeout(5000);
    for (const h of ['#search', '#scan']) for (const [gap, busy] of [[90], [260], [120, 450]]) {
      await go(p, h); await calm(p); const b = await mid(p, '.tabbar a.scan'); if (busy) await p.evaluate(ms => { addEventListener('click', () => { const t0 = performance.now(); while (performance.now() - t0 < ms); }, { once: true }); }, busy);
      const t = await twice(p, b, gap); const on = await live(p); await p.waitForTimeout(300); const s = await camS(p), err = s.msg;
      ok('G pressed twice within ' + gap + ' ms from ' + h + (busy ? ' on a page kept busy' : '') + ': the camera is on, asked for once, no message', on && s.stage === 'live' && s.live && s.asked === 1 && !err, J(s) + ' ' + J(t));
    }
    // camera on: another press changes nothing
    await calm(p); await tap(p, '.tabbar a.scan'); await p.waitForTimeout(400); const s0 = await camS(p); ok('G pressed once more while the camera is on: it stays on and is not started again', s0.stage === 'live' && s0.live && s0.asked === 1, J(s0));
    // a scan result waits on the scan page: the button shows it, whatever page it is pressed on
    await scanBy(p, () => pick(p)); const n0 = (await camS(p)).asked; await calm(p); await tap(p, '.tabbar a[data-tab="search"]'); await p.waitForFunction(() => !document.querySelector('#view-search').hidden); await calm(p); await tap(p, '.tabbar a.scan'); await p.waitForTimeout(500); const s1 = await camS(p);
    ok('G with a scan result there, the button only brings it back', s1.view === 'view-scan' && s1.stage === 'shot' && s1.card && s1.asked === n0, J(s1) + ' ' + n0);
    // a typed look-up is put away and the camera starts, in one press
    for (const [from, leave] of [['the card of a number', false], ['another page, a card of a number left behind', true]]) { await go(p, '#find=sw0585'); await p.waitForSelector('#results .detail .dkv'); if (leave) { await calm(p); await tap(p, '.tabbar a[data-tab="stats"]'); await p.waitForFunction(() => !document.querySelector('#view-stats').hidden); } await calm(p); await tap(p, '.tabbar a.scan'); await p.waitForTimeout(700); const s2 = await camS(p); ok('G (D2) from ' + from + ' one press ends at the viewfinder', s2.view === 'view-scan' && s2.stage === 'live' && s2.asked === 1, J(s2)); }
    // no other way to the scan page starts the camera
    await go(p, '#scan'); await p.waitForTimeout(400); const s3 = await camS(p); await go(p, '#stats'); await calm(p); await p.evaluate(() => { const a = document.querySelector('#view-stats a[href="#scan"]'); a.click(); }); await p.waitForTimeout(500); const s4 = await camS(p); await p.goBack(); await p.waitForTimeout(300); await p.goForward(); await p.waitForTimeout(400); const s5 = await camS(p);
    ok('G by address, by another link and by the back and forward buttons the scan page opens without the camera', [s3, s4, s5].every(s => s.view === 'view-scan' && s.stage === 'idle' && s.asked === 0), J([s3, s4, s5].map(s => [s.view, s.stage, s.asked])));
  });
  await part('scan button: camera refused', async () => {
    // a browser of its own that has a camera and says no when the page asks for it
    const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream=deny'] }); browsers.push(b);
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'zh-TW', hasTouch: true, isMobile: true }); await wire(c); await dress(c); const p = await c.newPage(); p.setDefaultTimeout(6000);
    for (const h of ['#search', '#scan']) { await go(p, h); await calm(p); await tap(p, '.tabbar a.scan'); await p.waitForFunction(() => !document.querySelector('#camMsg').hidden); const s = await camS(p), m = await at(p, '#camMsg'), t = await at(p, '.tabbar a.scan');
      ok('G refused from ' + h + ': the scan page with the message 相機沒有開啟權限…, readable above the round button, nothing else', s.view === 'view-scan' && s.stage === 'idle' && s.asked === 1 && /相機沒有開啟權限/.test(s.msg) && !!m && m.b <= t.y + 0.5, J(s).slice(0, 200) + ' ' + J(m));
      await audit(p, 'camera refused, from ' + h, { end: true }); await calm(p); const n = s.asked; await tap(p, '.tabbar a.scan'); await p.waitForTimeout(500); const s2 = await camS(p); ok('G refused, pressed again: asked again, same message', s2.asked === n + 1 && s2.stage === 'idle' && /相機沒有開啟權限/.test(s2.msg), J(s2).slice(0, 160)); }
  });

  // --- 8. the keyboard
  const press = async (p, k, n) => { for (let i = 0; i < (n || 1); i++) await p.keyboard.press(k); };
  await part('keyboard: the search page', async () => {
    const x = await mkG([1280, 800, true]), p = await x.newPage(); await go(p); const seq = [];
    for (let i = 0; i < 28; i++) { await press(p, 'Tab'); seq.push(await focusOf(p)); }
    const want = ['settings', '#sQ', 's-scope', 's-filters', 'skind=fig', '#sY0', '#sY1'], got = seq.slice(0, 7), chips = seq.slice(7, 17), rest = seq.slice(17, 22);
    ok('G Tab goes through the page from top to bottom: gear, box, 目錄, 篩選, the chosen kind, both year handles, ten chips, round button, sort, direction, view, 跳到主選單, group header, tiles', got.join() === want.join() && chips.every(s => /^s-chip:theme=/.test(s)) && rest.join() === 's-more:theme,#sSort,s-dir,s-view,skip-nav' && seq[22].startsWith('s-group') && seq.slice(23).every(s => /^cell /.test(s)), seq.join(' ').slice(0, 700));
    await press(p, 'Shift+Tab', 5); ok('G Shift+Tab goes back the same way', await focusOf(p) === seq[22], await focusOf(p));
    // a chip that is scrolled out of its row is brought into view by the focus
    const inRow = []; await p.focus('#sSort'); await press(p, 'Shift+Tab', 2); for (let i = 0; i < 10; i++) { await p.waitForTimeout(60); inRow.push(await p.evaluate(() => { const a = document.activeElement, r = a.querySelector('.b').getBoundingClientRect(), s = a.closest('.schips').getBoundingClientRect(); return Math.round(r.left - s.left) + '…' + Math.round(r.right - s.right) + (r.right <= s.right + 1 && r.left >= s.left - 1 ? '' : ' outside'); })); await press(p, 'Shift+Tab'); }
    ok('G a chip that gets the focus is brought into its row\'s view', inRow.every(v => !/outside/.test(v)), inRow.join(' '));
    // kinds
    await p.focus('input[name="skind"][value="fig"]'); await press(p, 'ArrowRight'); await settled(p); const k1 = await focusOf(p), n1 = await p.evaluate(() => document.querySelector('.sg .n').textContent); await press(p, 'ArrowRight'); await settled(p); const k2 = await focusOf(p); await press(p, 'ArrowRight'); await settled(p); const k3 = await focusOf(p); await press(p, 'ArrowLeft', 2); await settled(p); const k4 = await focusOf(p), st = await state(p); await press(p, 'ArrowLeft'); await settled(p);
    ok('G arrow keys go round the three kinds, the list follows, the focus stays on the chosen kind', [k1, k2, k3, k4].join() === 'skind=set,skind=part,skind=fig,skind=set' && /23,242/.test(n1) && /kind=set/.test(st) && await focusOf(p) === 'skind=fig', [k1, k2, k3, k4, n1].join(' '));
    // years
    const yv = () => p.evaluate(() => ['#sY0', '#sY1'].map(s => { const e = document.querySelector(s); return e.value + '/' + e.getAttribute('aria-valuetext'); }).join(' ')); const y0 = await yv(); await p.focus('#sY0'); await press(p, 'ArrowRight', 3); const y1 = await yv(); await press(p, 'End'); const y2 = await yv(); await p.waitForTimeout(300); await settled(p); const f2 = await focusOf(p); await press(p, 'Home'); await p.focus('#sY1'); await press(p, 'ArrowLeft', 2); const y3 = await yv(); await press(p, 'Home'); const y4 = await yv(); await press(p, 'End'); await p.waitForTimeout(300); await settled(p); const y5 = await yv();
    ok('G arrow keys, Home and End move the year handles by a year or to the end; they cannot cross; the value is said as 2019 年', y0 === '1975/1975 年 2026/2026 年' && y1 === '1978/1978 年 2026/2026 年' && y2 === '2026/2026 年 2026/2026 年' && f2 === '#sY0' && y3 === '1975/1975 年 2024/2024 年' && y4 === '1975/1975 年 1975/1975 年' && y5 === y0, [y0, y1, y2, f2, y3, y4, y5].join(' ; '));
    // sort and direction
    await p.focus('#sSort'); await press(p, 'ArrowDown'); await settled(p); const s1 = [await focusOf(p), await p.evaluate(() => document.querySelector('#sSort').value + ' ' + document.querySelector('.sg .nm').textContent)]; await press(p, 'ArrowUp'); await settled(p); await press(p, 'Tab'); await press(p, 'Enter'); await settled(p); const s2 = [await focusOf(p), await p.evaluate(() => document.querySelector('[data-act="s-dir"]').getAttribute('aria-label') + ' ' + document.querySelector('.sg .nm').textContent)]; await press(p, 'Space'); await settled(p); const s3 = await p.evaluate(() => document.querySelector('[data-act="s-dir"]').getAttribute('aria-label'));
    ok('G arrow keys change the sort, Enter and Space turn the direction, the focus stays', /^#sSort,theme (?!\d{4}$)\S/.test(s1.join()) && s2[0] === 's-dir' && s2[1] === '由舊到新 1975' && s3 === '由新到舊', J([s1, s2, s3]));
    // view, group, more
    await p.focus('[data-act="s-view"]'); await press(p, 'Enter'); await settled(p); const v1 = [await focusOf(p), await p.evaluate(() => !!document.querySelector('.sgrid.list'))]; await press(p, 'Enter'); await settled(p); await press(p, 'Tab', 2); await press(p, 'Enter'); await settled(p); const g1 = [await focusOf(p), await p.evaluate(() => document.activeElement.getAttribute('aria-expanded'))]; await press(p, 'Enter'); await settled(p);
    ok('G Enter switches the view and folds a group; the focus stays on the button', v1.join() === 's-view,true' && /^s-group/.test(g1[0]) && g1[1] === 'false', J([v1, g1]));
    await p.focus('[data-act="s-page"]'); const nth = await p.evaluate(() => document.querySelectorAll('#sResults .cell').length); await press(p, 'Enter'); await p.waitForFunction(n => document.querySelectorAll('#sResults .cell').length > n, nth); await p.waitForTimeout(400); const pg = await p.evaluate(() => { const c = Array.from(document.querySelectorAll('#sResults .cell')), r = document.activeElement.getBoundingClientRect(); return [c.indexOf(document.activeElement), r.top >= 0 && r.top < innerHeight]; });
    ok('G after 顯示更多 the focus is on the first of the new tiles, and that is on the screen', pg[0] === nth && pg[1], J(pg) + ' of ' + nth);
    // filters and scope
    await p.evaluate(() => window.scrollTo(0, 0)); await p.focus('[data-act="s-filters"]'); await press(p, 'Enter'); await settled(p); const f1 = [await focusOf(p), await p.evaluate(() => document.activeElement.getAttribute('aria-expanded'))]; await press(p, 'Tab', 2); const f3 = await focusOf(p); ok('G 篩選 folded with Enter keeps the focus, and Tab then skips what is folded away', f1.join() === 's-filters,false' && f3 === '#sSort', J([f1, f3])); await p.focus('[data-act="s-filters"]'); await press(p, 'Enter');
    await p.focus('#sThemes .schip'); await press(p, 'Space'); await settled(p); const c1 = await focusOf(p); await p.focus('.schip.clr'); await press(p, 'Enter'); await settled(p); const c2 = await focusOf(p); ok('G a chip pressed with the space bar keeps the focus; after 清除 the focus is on the first chip of the row', /^s-chip:theme=/.test(c1) && /^s-chip:theme=/.test(c2), c1 + ' ' + c2);
  });
  await part('keyboard: the windows and the way back', async () => {
    const x = await mkG([1280, 800, true]), p = await x.newPage(); await go(p);
    await p.focus('#sThemes .sround'); await press(p, 'Enter'); await p.waitForSelector('#dlgPick[open]'); const a = await p.evaluate(() => document.querySelector('#dlgPick').contains(document.activeElement)); const names = []; for (let i = 0; i < 6; i++) { names.push(await focusOf(p)); await press(p, 'Tab'); }
    await p.focus('#pickQ'); await p.keyboard.type('city'); await press(p, 'Enter'); const open1 = await p.evaluate(() => [document.querySelector('#dlgPick').open, Array.from(document.querySelectorAll('#pickList .pick')).filter(e => !e.hidden).length]); ok('G window with all themes: the focus goes into it; Enter in its box filters and does not close it', a && open1[0] && open1[1] > 0 && open1[1] < 60, J([names, open1]));
    // (in a search box with something in it the browser takes the first Escape to empty the box)
    await press(p, 'Escape'); if (await p.evaluate(() => document.querySelector('#dlgPick').open && !document.querySelector('#pickQ').value)) await press(p, 'Escape'); await p.waitForFunction(() => !document.querySelector('#dlgPick').open); await p.waitForTimeout(80); ok('G Escape closes it and the focus is back on the round button', await focusOf(p) === 's-more:theme', await focusOf(p));
    await press(p, 'Enter'); await p.waitForSelector('#dlgPick[open]'); await p.waitForTimeout(400); await p.focus('#pickList input'); await press(p, 'Space'); const ch = await p.evaluate(() => document.activeElement.checked); await p.focus('#dlgPick .btn.primary'); await press(p, 'Enter'); await p.waitForFunction(() => !document.querySelector('#dlgPick').open); await settled(p); await p.waitForTimeout(80); const fo = await focusOf(p), on = await p.evaluate(() => document.activeElement.getAttribute('aria-pressed'));
    ok('G something ticked with the space bar and 完成 with Enter: the focus is on the chosen chip', ch && /^s-chip:theme=/.test(fo) && on === 'true', fo + ' ' + on);
    await calm(p); await p.evaluate(() => document.querySelector('.schip.clr').click()); await settled(p); await calm(p);
    // the part window
    await p.focus('input[name="skind"][value="fig"]'); await press(p, 'ArrowLeft'); await settled(p); await p.evaluate(() => document.querySelectorAll('#sResults .cell')[2].focus()); const c0 = await focusOf(p); await press(p, 'Enter'); await p.waitForSelector('#dlgPart[open]'); const inP = await p.evaluate(() => document.querySelector('#dlgPart').contains(document.activeElement)); await p.waitForTimeout(400); await p.focus('#partBody .tab'); await press(p, 'Enter'); const tb = await focusOf(p); await press(p, 'Escape'); await p.waitForFunction(() => !document.querySelector('#dlgPart').open); await p.waitForTimeout(80); const c1 = await focusOf(p);
    ok('G part window: Enter on a tile opens it with the focus inside, a colour keeps the focus, Escape goes back to the same tile', inP && /^part-color/.test(tb) && c1 === c0 && /^cell /.test(c0), [c0, tb, c1].join(' ')); await press(p, 'Enter'); await p.waitForSelector('#dlgPart[open]'); await p.waitForTimeout(400); await p.focus('[data-act="part-add"]'); await press(p, 'Enter'); await p.waitForFunction(() => !document.querySelector('#dlgPart').open); await p.waitForTimeout(150); ok('G 加入收藏 with Enter: the window closes and the focus is back on the tile, which now carries its number', await focusOf(p) === c0 && await p.evaluate(() => (document.activeElement.querySelector('.own') || {}).textContent) === '1', await focusOf(p));
    // a card and back
    await p.focus('input[name="skind"][value="part"]'); await press(p, 'ArrowRight'); await settled(p); await p.evaluate(() => { const c = document.querySelectorAll('#sResults .cell')[64]; c.focus(); c.scrollIntoView({ block: 'center' }); }); const f0 = await focusOf(p), y0 = await p.evaluate(() => Math.round(scrollY)); await press(p, 'Enter'); await p.waitForSelector('[data-act="row-back"]'); await p.waitForTimeout(300); const h = await focusOf(p); await p.focus('[data-act="row-back"]'); await press(p, 'Enter'); await p.waitForFunction(() => !document.querySelector('#view-search').hidden); await p.waitForTimeout(150); const f1 = await focusOf(p), y1 = await p.evaluate(() => Math.round(scrollY)), seen1 = await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return r.top >= 0 && r.bottom <= document.querySelector('.tabbar').getBoundingClientRect().top; });
    ok('G Enter on a tile opens the card with the focus on its heading; 回到搜尋 goes back to the same tile at the same place', h === '#resHead' && f1 === f0 && Math.abs(y1 - y0) <= 1 && seen1, [f0, h, f1, y0, y1].join(' ')); await press(p, 'Enter'); await p.waitForSelector('[data-act="row-back"]'); await p.goBack(); await p.waitForFunction(() => !document.querySelector('#view-search').hidden); await p.waitForTimeout(150); ok('G the browser\'s back button does the same', await focusOf(p) === f0, await focusOf(p));
    await p.evaluate(() => { const c = document.querySelectorAll('#sResults .cell')[0]; c.focus(); }); await p.evaluate(() => window.scrollTo(0, 0)); await press(p, 'Tab', 1); const vis = []; for (let i = 0; i < 14; i++) { await press(p, 'Tab'); vis.push(await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(), b = document.querySelector('.tabbar a.scan').getBoundingClientRect(); return r.bottom <= b.top + 1 && r.top >= -1; })); }
    ok('G going on with Tab, no tile that gets the focus is behind the bar or the round button', vis.every(Boolean), vis.join());
  });
  // rings: a picture of the control with the focus and one without are compared; what has changed must differ 3:1 from what was there, and must be there on all four sides
  await part('focus rings', async () => {
    const labCtx = await browser.newContext(); await wire(labCtx); const lab = await labCtx.newPage(); ctxs.push(labCtx);
    const differ = async (a, b) => lab.evaluate(async ([a, b]) => { const im = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); }; const A = await im(a), B = await im(b), W = A.width, H = A.height; const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }, L = (d, i) => 0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]);
      let n = 0, l = W, r = 0, t = H, bt = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, p = L(A.data, i), q = L(B.data, i), c = (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); if (c >= 3) { n++; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); bt = Math.max(bt, y); } } return { n, box: [l, t, r, bt], W, H }; }, [a.toString('base64'), b.toString('base64')]);
    const list = [['the gear', '[data-act="settings"]'], ['the box (ring round the pill)', '#sQ', '#formSearch'], ['目錄', '[data-act="s-scope"]'], ['篩選', '[data-act="s-filters"]'], ['the chosen kind', 'input[name="skind"]:checked', 'input[name="skind"]:checked + span'], ['the first year handle', '#sY0', '', 'thumb'], ['the last year handle', '#sY1', '', 'thumb'], ['a chip', '#sThemes .schip[aria-pressed="false"]', '#sThemes .schip[aria-pressed="false"] .b'], ['the chosen chip', '#sThemes .schip[aria-pressed="true"]', '#sThemes .schip[aria-pressed="true"] .b'], ['清除', '.schip.clr', '.schip.clr .b'], ['the round search button', '#sThemes .sround', '#sThemes .sround span'], ['the sort', '#sSort'], ['the direction', '[data-act="s-dir"]'], ['the view', '[data-act="s-view"]'], ['a group header', '.sg button'], ['a tile', '#sResults .cell'], ['bar: 收藏', '.tabbar a[data-tab="collection"]'], ['the scan button', '.tabbar a.scan'], ['bar: 搜尋', '.tabbar a[data-tab="search"]']];
    for (const scheme of ['light', 'dark']) { const x = await mkG(S390, { colorScheme: scheme }), p = await x.newPage(); await go(p); await calm(p); await tap(p, '#sThemes .schip', 0); await settled(p); await p.waitForTimeout(200); await p.keyboard.press('Shift');
      const bad = [], all = []; for (const [name, sel, ringOf, thumb] of list) { const r = await p.evaluate(([s, t]) => { const e = document.querySelector(s), q = e.getBoundingClientRect(); if (!t) return { x: q.left, y: q.top, w: q.width, h: q.height }; const f = (e.value - e.min) / (e.max - e.min); return { x: q.left + (q.width - 18) * f, y: q.top, w: 18, h: 18 }; }, [ringOf || sel, thumb]); const cl = { x: Math.max(0, r.x - 8), y: Math.max(0, r.y - 8) }; cl.width = Math.min(390, r.x + r.w + 8) - cl.x; cl.height = Math.min(844, r.y + r.h + 8) - cl.y;
        await p.evaluate(() => document.activeElement && document.activeElement.blur()); const a = await p.screenshot({ clip: cl }); await p.evaluate(s => document.querySelector(s).focus({ preventScroll: true }), sel); const b = await p.screenshot({ clip: cl }); const d = await differ(a, b); const near = d.n >= 2 * (r.w + r.h) * 0.9 && d.box[0] <= 14 && d.box[1] <= 14 && d.box[2] >= d.W - 15 && d.box[3] >= d.H - 15; all.push(name + ' ' + d.n); if (!near) bad.push(name + ' ' + J(d) + ' for ' + J(r)); }
      ok('G ' + scheme + ': every control of the search page and the bar shows a ring of 3:1 on all four sides when the keyboard reaches it', !bad.length, bad.join(' ; ') || all.join(', ')); await x.close(); }
  });

  // --- 9. what a screen reader gets
  await part('screen reader: names and roles', async () => {
    const x = await mkG(S390), p = await x.newPage(); await go(p); const id = await p.evaluate(() => document.querySelector('#sResults .cell').dataset.id); await p.evaluate(id => localStorage.setItem('mfs.collection', JSON.stringify([{ id, type: 'fig', name: 'x', qty: 3, cond: 'U' }])), id); await go(p);
    const t = await axTree(p), find = (role, name) => t.find(n => n.role === role && (name instanceof RegExp ? name.test(n.name) : n.name === name)), CTL = /^(button|link|searchbox|textbox|slider|radio|combobox|checkbox|MenuListPopup|DisclosureTriangle)$/;
    ok('G every control has a name', !t.some(n => CTL.test(n.role) && n.role !== 'MenuListPopup' && !n.name.trim()), J(t.filter(n => CTL.test(n.role) && !n.name.trim()).slice(0, 5)));
    const need = [['heading', '搜尋'], ['button', '設定'], ['search', ''], ['searchbox', '用名稱或編號搜尋目錄'], ['button', /^目錄/], ['button', '篩選'], ['radiogroup', '要搜尋的類型'], ['radio', '人偶'], ['radio', '套組'], ['radio', '零件'], ['slider', '最早年份'], ['slider', '最晚年份'], ['group', '年份'], ['group', '主題'], ['button', '搜尋主題'], ['combobox', '排序'], ['button', '由新到舊'], ['button', '改用清單顯示'], ['navigation', '主選單']]; const miss = need.filter(([r, n]) => !find(r, n)).map(a => a.join(' '));
    ok('G the search page in the tree of the screen reader: every control with its role and name', !miss.length, 'missing: ' + miss.join(' ; '));
    const f = find('button', '篩選'), sc = find('button', /^目錄/), sl = find('slider', '最晚年份'), gh = find('button', /^\d{4} ?前 500 筆/), r = find('radio', '人偶'), chip = find('button', /^City|^Star Wars/); ok('G states: 篩選 expanded, 目錄 not pressed, 人偶 checked, a group header expanded with name and note, a chip not pressed, the slider\'s value in words', f && f.expanded === true && sc && sc.pressed === 'false' && r && r.checked === 'true' && gh && gh.expanded === true && chip && chip.pressed === 'false' && sl && (sl.valuetext === '2026 年' || sl.value === 2026 || sl.value === '2026'), J([f, sc, r, gh, chip, sl].map(n => n && [n.name, n.expanded, n.pressed, n.checked, n.value, n.valuetext])));
    ok('G the button 目錄 says what pressing it does', !!sc && /只列收藏/.test(sc.desc), J(sc && [sc.name, sc.desc]));
    const cells = t.filter(n => n.role === 'link' && /，\d{4} 年/.test(n.name)); ok('G a picture-only tile is a link named with number, name and year (and how many are in the collection), and says it once', cells.length === 500 && cells[0].name.startsWith(id + ' ') && /，收藏裡有 3 個$/.test(cells[0].name) && cells.every(n => !n.desc) && t.filter(n => /^(image|img)$/.test(n.role)).length === 0, J([cells.length, cells[0], t.filter(n => /^(image|img)$/.test(n.role)).slice(0, 2)]));
    ok('G group headers are headings', t.some(n => n.role === 'heading' && /^\d{4}/.test(n.name) && n.level === 2), J(t.filter(n => n.role === 'heading').slice(0, 4).map(n => [n.name, n.level])));
    await kind(p, 'part'); const u = await axTree(p), pc = u.filter(n => n.role === 'button' && /，(19|20)\d\d(–\d{4})?/.test(n.name)); ok('G 零件: tiles are buttons with number, name and years; the two chip rows and their round buttons have names of their own', pc.length === 500 && ['零件分類', '顏色', '首次出現年份'].every(n => u.some(k => k.role === 'group' && k.name === n)) && ['搜尋分類', '搜尋顏色'].every(n => u.some(k => k.role === 'button' && k.name === n)), J([pc.length, pc[0] && pc[0].name]));
    await calm(p); await tap(p, '[data-act="s-view"]'); await p.waitForSelector('.sgrid.list'); await settled(p); const li = (await axTree(p)).filter(n => n.role === 'button' && / 色/.test(n.name)); ok('G the list: a row says name, number, category, years and colours', li.length >= 400 && /\d/.test(li[0].name), J(li[0] && li[0].name));
    await calm(p); await tap(p, '#sResults .cell'); await p.waitForSelector('#dlgPart[open]'); const d = await axTree(p), dl = d.find(n => n.role === 'dialog'); ok('G the part window is a dialog with the part\'s name; its colours are toggle buttons in a named group', dl && dl.name.length > 2 && d.some(n => n.role === 'group' && /^顏色（\d+ 色）$/.test(n.name)) && d.some(n => n.role === 'button' && n.pressed === 'true'), J(dl && dl.name)); await closeDlg(p);
    await tap(p, '#sCats .sround'); await p.waitForSelector('#dlgPick[open]'); const q = await axTree(p), dq = q.find(n => n.role === 'dialog'); ok('G the window with all categories: a dialog called 零件分類, a named box, check boxes with name and count', dq && dq.name === '零件分類' && q.some(n => n.role === 'searchbox' && n.name === '在清單裡找') && q.filter(n => n.role === 'checkbox' && /\S+ ?[\d,]+$/.test(n.name)).length > 40, J(q.filter(n => n.role === 'checkbox').slice(0, 2).map(n => n.name)));
  });
  await part('screen reader: what is said when the results change', async () => {
    const x = await mkG(S390), p = await x.newPage(); await go(p); await p.waitForTimeout(300); const said = async () => { await p.waitForTimeout(350); return p.evaluate(() => window.__G.said.splice(0)); };
    const s0 = await said(); ok('G on opening: how many there are is said once', s0.filter(s => /找到/.test(s)).length === 1 && /^sr: 找到 16,868 款人偶$/.test(s0[s0.length - 1]), J(s0));
    const steps = [['typing a word', async () => { await p.fill('#sQ', 'droid'); await p.waitForTimeout(260); }, /^sr: 找到 [\d,]+ 款人偶$/], ['a chip', async () => { await calm(p); await tap(p, '#sThemes .schip', 1); }, /^sr: (找到 [\d,]+ 款|找不到符合的)人偶$/], ['a word that is not there', async () => { await p.fill('#sQ', 'zz9 not there'); await p.waitForTimeout(260); }, /^sr: 找不到符合的人偶$/], ['清除篩選', async () => { await calm(p); await tap(p, '#sResults [data-act="s-clear"]'); }, /^sr: 找到 16,868 款人偶$/], ['another kind', async () => { await kind(p, 'set'); }, /^sr: 找到 23,242 款套組$/], ['a year fewer', async () => { await p.focus('#sY0'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(260); }, /^sr: 找到 [\d,]+ 款套組$/], ['only the collection', async () => { await calm(p); await tap(p, '[data-act="s-scope"]'); }, /^sr: 找不到符合的套組$/]];
    let most = 0; for (const [name, act, want] of steps) { await act(); await settled(p); const s = await said(), res = s.filter(t => /找到|找不到/.test(t)); most = Math.max(most, s.filter(t => /讀取/.test(t)).length); ok('G ' + name + ': the new number is said, once', res.length === 1 && want.test(res[0]), J(s)); }
    await calm(p); await tap(p, '[data-act="s-scope"]'); await settled(p); await said(); await calm(p); await tap(p, '[data-act="s-dir"]'); await settled(p); const sd = await said(); await calm(p); await tap(p, '[data-act="s-view"]'); await settled(p); const sv = await said(); ok('G another order or another view changes no number and says none', !sd.concat(sv).some(t => /找到/.test(t)), J([sd, sv]));
    await go(p); await kind(p, 'part'); await said(); await p.fill('#sQ', 'brick'); await p.waitForTimeout(300); await settled(p); const pr = (await said()).filter(t => /讀取/.test(t)); ok('G while all lists are read, the counting (1／26, 2／26 …) is not read out number by number: at most three messages', Math.max(most, pr.length) <= 3, 'messages: ' + pr.length + ' ' + J(pr.slice(0, 6)) + ' … ' + most);
  });
  await part('screen reader: the live region on every page', async () => {
    const x = await mkG(S390), p = await x.newPage(); await seed(p, seedCol(6), HIST); const got = [];
    for (const h of ['#search', '#scan', '#collection', '#stats', '#history', '#find=sw0585']) { await go(p, h); await p.waitForTimeout(200); got.push([h, await p.evaluate(() => { const e = document.querySelector('#sr'); return !e.closest('[hidden], [aria-hidden="true"], [inert], main, dialog') && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility === 'visible' && e.getAttribute('aria-live') === 'polite'; }), (await axTree(p)).some(n => n.role === 'status' && n.live === 'polite')].join()); }
    ok('G the live region is there for a screen reader on every page', got.every(g => /,true,true$/.test(g)), got.join(' ')); const said = async () => { await p.waitForTimeout(300); return p.evaluate(() => window.__G.said.splice(0).join(' | ')); };
    await go(p, '#scan'); await said(); await scanBy(p, () => pick(p)); const a = await said(); await go(p, '#history'); await said(); await calm(p); await tap(p, '.hist [data-act="hist-open"]'); await p.waitForSelector('#resHead'); const b = await said(); await go(p, '#find=sw0585'); await p.waitForSelector('#results .detail .dkv'); const c = await said(); ok('G and things are said on the pages that existed before: a scan, a record that is opened, a number that is looked up', /找到 \d+ 個可能的結果/.test(a) && /已開啟紀錄：/.test(b) && c.length > 0, [a, b, c].join(' ;; ').slice(0, 500));
    await go(p, '#collection'); await p.waitForSelector('#colList [data-act="edit"]'); await said(); await calm(p); await tap(p, '#colList [data-act="edit"]'); await p.waitForSelector('#dlgItem[open]'); await calm(p); await p.evaluate(() => document.querySelector('#btnItemDelete').scrollIntoView()); await tap(p, '#btnItemDelete'); await p.waitForSelector('#dlgAsk[open]'); await calm(p); await tap(p, '#dlgAsk .btn.danger'); const e = await said(); ok('G something taken out of the collection is said', e.length > 0, e);
  });

  // --- 10. contrast, from the colours as painted
  await part('contrast', async () => {
    for (const scheme of ['light', 'dark']) { const x = await mkG(S390, { colorScheme: scheme }), p = await x.newPage(); await seed(p, seedCol(12), HIST); const bad = [], low = []; const look = async name => { const r = await p.evaluate(() => window.__G.pale()); low.push(name + ' ' + r.low); r.bad.forEach(b => bad.push(name + ': ' + b)); };
      await go(p); const own = await p.evaluate(() => document.querySelector('#sResults .cell').dataset.id); await p.evaluate(id => { const c = JSON.parse(localStorage.getItem('mfs.collection')); c.push({ id, type: 'fig', name: 'x', qty: 3, cond: 'U' }); localStorage.setItem('mfs.collection', JSON.stringify(c)); }, own); await go(p); await look('search');
      await calm(p); await tap(p, '#sThemes .schip', 0); await settled(p); await p.focus('#sY0'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(260); await settled(p); await look('chips and years chosen'); await calm(p); await tap(p, '[data-act="s-view"]'); await p.waitForSelector('.sgrid.list'); await settled(p); await look('list'); await p.fill('#sQ', 'zz9 not there'); await p.waitForSelector('#sResults .empty'); await look('nothing found');
      await calm(p); await tap(p, '#sThemes .sround'); await p.waitForSelector('#dlgPick[open]'); await look('window with all themes'); await closeDlg(p); await p.fill('#sQ', ''); await kind(p, 'part'); await calm(p); await tap(p, '#sResults .cell'); await p.waitForSelector('#dlgPart[open]'); await look('part window'); await closeDlg(p);
      for (const [h, s] of [['#collection', '#colList .item'], ['#stats', '.tiles'], ['#history', '.hist li'], ['#scan', '.stage-idle'], ['#find=sw0585', '#results .detail .dkv']]) { await go(p, h); await p.waitForSelector(s); await look(h); } await calm(p); await tap(p, '[data-act="settings"]'); await p.waitForSelector('#dlgSettings[open]'); await look('settings'); await closeDlg(p);
      ok('G ' + scheme + ': every text is at least 4.5:1 (3:1 when large)', !bad.length, bad.join(' ; ').slice(0, 1500) || low.join(', '));
      // what shows where a control is and what state it is in: 3:1
      await go(p, '#search'); await calm(p); await tap(p, '#sThemes .schip', 0); await settled(p); await p.focus('#sY0'); await press(p, 'ArrowRight', 5); await p.waitForTimeout(260); await settled(p); await p.evaluate(() => document.activeElement.blur());
      const e = await p.evaluate(() => { const G = window.__G, q = s => document.querySelector(s), out = {}, page = G.under(document.querySelector('#view-search')), sur = G.under(q('#formSearch')), put = (n, a, b) => { out[n] = G.ratio(a[3] < 1 ? [0, 1, 2].map(i => a[i] * a[3] + b[i] * (1 - a[3])) : a, b); };
        put('pill border / page', G.colour(q('#formSearch'), 'borderTopColor'), page); put('pill border / inside', G.colour(q('#formSearch'), 'borderTopColor'), sur); put('magnifier', G.colour(q('#formSearch label'), 'color'), sur); put('scope icon', G.colour(q('.sscope svg'), 'color'), sur); put('sliders icon', G.colour(q('[data-act="s-filters"] svg'), 'color'), sur); put('underline of the kind', G.colour(q('.skind input:checked + span'), 'borderBottomColor'), page);
        put('chosen part of the slider', G.colour(q('#sRange .fill'), 'backgroundColor'), page); put('chosen bar / page', G.colour(q('#sHist i.on'), 'backgroundColor'), page); put('chosen chip / page', G.colour(q('.schip[aria-pressed="true"] .b'), 'backgroundColor'), page); put('清除 border', G.colour(q('.schip.clr .b'), 'borderTopColor'), page); put('round button border', G.colour(q('.sround span'), 'borderTopColor'), page); put('round button icon', G.colour(q('.sround svg'), 'color'), page); put('caret of the sort', G.colour(q('.ssel'), 'borderTopColor', '::after'), page); put('arrow', G.colour(q('[data-act="s-dir"] svg'), 'color'), page); put('view icon', G.colour(q('[data-act="s-view"] svg'), 'color'), page); put('chevron', G.colour(q('.sg svg'), 'color'), page); put('gear', G.colour(q('.icon-btn svg'), 'color'), G.under(q('.icon-btn'))); put('scan button / bar', G.colour(q('.tabbar a.scan'), 'backgroundColor'), G.under(q('.tabbar'))); put('scan button / page', G.colour(q('.tabbar a.scan'), 'backgroundColor'), page); put('camera icon', G.colour(q('.tabbar a.scan svg'), 'color'), G.colour(q('.tabbar a.scan'), 'backgroundColor')); put('bar icon', G.colour(q('.tabbar a[data-tab="stats"] svg'), 'color'), G.under(q('.tabbar'))); put('current bar icon', G.colour(q('.tabbar a[data-tab="search"] svg'), 'color'), G.under(q('.tabbar'))); return out; });
      const weak = Object.keys(e).filter(k => e[k] < 3); ok('G ' + scheme + ': outlines, icons and marks that show a control or its state are at least 3:1', !weak.length, weak.map(k => k + ' ' + e[k]).join(' ; ') || J(e));
      const g = await p.evaluate(() => { const G = window.__G, q = s => document.querySelector(s), page = G.under(q('#view-search')), mix = a => [0, 1, 2].map(i => a[i] * a[3] + page[i] * (1 - a[3])); return { 'bars outside the chosen years / page': G.ratio(mix(G.colour(q('#sHist i:not(.on):not(.z)'), 'backgroundColor')), page), 'rest of the slider\'s line / page': G.ratio(G.colour(q('#sRange'), 'backgroundColor', '::before'), page) }; });
      ok('G ' + scheme + ': bars outside the chosen years can still be told from the page (1.5:1; they are only the muted part of a picture)', g['bars outside the chosen years / page'] >= 1.5, J(g)); await x.close(); }
  });

  // --- 11. less motion, larger text
  await part('less motion', async () => {
    const x = await mkG(S390, { reducedMotion: 'reduce' }), p = await x.newPage(); await go(p); const q = async () => p.evaluate(() => { const out = []; document.querySelectorAll('body *').forEach(e => { if (e.closest('#sResults .cell') || e.closest('.spinner')) return; const s = getComputedStyle(e), big = v => v.split(',').some(t => parseFloat(t) > 0); if (big(s.transitionDuration) || big(s.animationDuration)) out.push(window.__G.nm(e)); if (s.scrollBehavior === 'smooth') out.push('smooth ' + window.__G.nm(e)); }); return out.concat(document.getAnimations().map(a => 'running ' + window.__G.nm(a.effect.target))).slice(0, 6); });
    const a = await q(); await calm(p); await tap(p, '#sThemes .sround'); await p.waitForSelector('#dlgPick[open]'); const b = await q(); await closeDlg(p); await go(p, '#scan'); const c = await q(); ok('G with reduced motion nothing on the search page, in its windows or on the scan page moves by itself or slides', !a.length && !b.length && !c.length, J([a, b, c]));
  });
  await part('text at 200 %', async () => {
    // (a hint inside a box may be cut then: the box has a name of its own, and what is typed scrolls)
    // a) the size the reader has set in the browser (the root font size); b) text enlarged by the phone or the browser itself: every letter twice as large, boxes as they are
    const x = await mkG(S390), p = await x.newPage(); await seed(p, seedCol(6), HIST);
    const big = how => p.evaluate(how => { if (how === 'root') { document.documentElement.style.fontSize = '200%'; return; } const all = Array.from(document.querySelectorAll('body *')).filter(e => !e.closest('svg') && !e.closest('.sgrid') && (e.matches('input, select, textarea') || Array.from(e.childNodes).some(n => n.nodeType === 3 && n.data.trim()))).map(e => [e, parseFloat(getComputedStyle(e).fontSize), getComputedStyle(e).lineHeight]); all.forEach(([e, f, l]) => { e.style.fontSize = f * 2 + 'px'; if (/px$/.test(l)) e.style.lineHeight = parseFloat(l) * 2 + 'px'; }); }, how);
    await go(p); await big('root'); await p.waitForTimeout(100); await audit(p, 'root font size 200 %, search', { end: true }); ok('G root font size 200 %: chips, kinds and tiles still work', await (async () => { await kind(p, 'set'); await calm(p); await tap(p, '#sThemes .schip', 0); await settled(p); return /kind=set.*chips=theme:/.test(await state(p)); })(), (await state(p)).slice(0, 200));
    await go(p); await big('all'); await p.waitForTimeout(150); const w = await p.evaluate(() => ({ wide: window.__G.wide(), cut: window.__G.cutOff('.schips, .syears', true), over: window.__G.overlap(), cov: window.__G.covered('#formSearch, #sKinds, #sTools') })); ok('G every letter twice as large, 390 px: the search page does not get wider than the screen, nothing is cut off, nothing lies on anything else', w.wide.over <= 0 && !w.wide.out.length && !w.cut.length && !w.over.length, J(w).slice(0, 1200));
    const use = []; await p.fill('#sQ', 'droid'); await p.waitForTimeout(300); await settled(p); use.push(/q=droid/.test(await state(p))); await p.fill('#sQ', ''); await p.waitForTimeout(300); await calm(p); await tap(p, '#sThemes .schip', 1); await settled(p); use.push(/chips=theme/.test(await state(p))); await calm(p); await tap(p, '[data-act="s-dir"]'); await settled(p); use.push(/由舊到新/.test(await state(p))); await calm(p); await tap(p, '[data-act="s-view"]'); await settled(p); use.push(/改用格狀顯示/.test(await state(p))); ok('G every letter twice as large: box, chips, direction and view can still be used', use.every(Boolean), use.join());
    for (const [h, s] of [['#collection', '#colList .item'], ['#stats', '.tiles'], ['#history', '.hist li'], ['#scan', '.stage-idle']]) { await go(p, h); await p.waitForSelector(s); await big('all'); await p.waitForTimeout(100); const v = await p.evaluate(() => ({ wide: window.__G.wide(), cut: window.__G.cutOff('.item .nm, .stepper', true) })); ok('G every letter twice as large, ' + h + ': not wider than the screen, nothing cut off', v.wide.over <= 0 && !v.wide.out.length && !v.cut.length, J(v).slice(0, 700)); }
  });

  // --- 12. sizes of what is pressed
  await part('target sizes', async () => {
    const x = await mkG(S320), p = await x.newPage(); const got = {}; const look = async (n, sel) => { got[n] = await p.evaluate(s => [window.__G.small(s, 44), window.__G.small(s, 1e5).length], sel); };
    await go(p); await look('search', '#view-search button, #view-search a, #view-search input, #view-search select, .top button'); await calm(p); await tap(p, '#sThemes .schip', 0); await settled(p); await look('search with a chip chosen', '#sFilters button'); await kind(p, 'part'); await look('parts', '#sFilters button');
    await calm(p); await tap(p, '#sCats .sround'); await p.waitForSelector('#dlgPick[open]'); await look('window with all categories', '#dlgPick button, #dlgPick label, #dlgPick input[type="search"]'); await closeDlg(p); await calm(p); await tap(p, '#sResults .cell'); await p.waitForSelector('#dlgPart[open]'); await look('part window', '#dlgPart button, #dlgPart a, #dlgPart select, #dlgPart input');
    for (const n in got) ok('G 320, ' + n + ': everything to press is at least 44 px wide and high (a year handle: the strip it slides on; a tick: its row)', !got[n][0].length && got[n][1] > 0, J(got[n][0]) + ' of ' + got[n][1]);
  });

  // --- 13. pictures are shown whole
  await part('pictures whole', async () => {
    const x = await mkG(S390), p = await x.newPage(); const col = [{ id: 'sw0585', type: 'fig', name: 'x', qty: 2, cond: 'U' }, { id: 'sw0001a', type: 'fig', name: 'y', qty: 1, cond: 'U', img: 'https://storage.googleapis.com/brickognize-static/thumbnails/v5.0/fig/sw0001a/0.webp' }]; await seed(p, col, HIST); const bad = [], n = [];
    const look = async name => { await p.waitForTimeout(150); const r = await p.evaluate(() => window.__G.pics()); n.push(name + ' ' + r.tall + '/' + r.n); if (r.out.length || !r.n) bad.push(name + ': ' + (r.out.join(', ') || 'no picture')); };
    await go(p); await look('figures'); await calm(p); await tap(p, '[data-act="s-view"]'); await p.waitForSelector('.sgrid.list'); await settled(p); await look('figures as a list'); await kind(p, 'set'); await look('sets as a list'); await calm(p); await tap(p, '[data-act="s-view"]'); await settled(p); await look('sets'); await kind(p, 'part'); await look('parts'); await calm(p); await tap(p, '#sResults .cell'); await p.waitForSelector('#dlgPart[open]'); await look('part window'); await closeDlg(p);
    await go(p, '#find=sw0585'); await p.waitForSelector('#results .detail .dkv'); await look('the card of a figure'); await go(p, '#find=75810'); await p.waitForSelector('#results .detail .dkv'); await look('the card of a set'); await go(p, '#scan'); await scanBy(p, () => pick(p)); await look('a scan result'); await go(p, '#collection'); await p.waitForSelector('#colList .item'); await look('collection');
    ok('G a picture, tall or wide, lies wholly inside its frame everywhere: grid, list, windows, cards, scan result, collection', !bad.length && n.filter(v => !/ 0\//.test(v)).length >= 5, bad.join(' ; ') + ' | tall/all: ' + n.join(', '));
  });

  // --- 14. what the last review changed in how it looks and handles
  await part('review: skip button', async () => {
    const x = await mkG(S390), p = await x.newPage(); await go(p); await p.focus('[data-act="s-view"]'); const seen = () => p.evaluate(() => { const r = document.querySelector('.skip').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }); const off = await seen();
    await p.keyboard.press('Tab'); const on = await seen(), f = await p.evaluate(() => document.activeElement.textContent); await p.keyboard.press('Enter'); const to = await p.evaluate(() => (document.activeElement.dataset || {}).tab), gone = await seen();
    ok('G in front of the list the Tab key reaches 跳到主選單; it shows only then, is 44 px high, and leads past the hundreds of tiles to the bar', off[0] <= 1 && off[1] <= 1 && f === '跳到主選單' && on[0] >= 44 && on[1] >= 44 && to === 'history' && gone[0] <= 1, J([off, f, on, to, gone]));
  });
  await part('review: page zoom 200 %', async () => {
    const x = await mkG([195, 422]), p = await x.newPage(); await go(p); const w = await p.evaluate(() => ({ wide: window.__G.wide(), cut: window.__G.cutOff('.schips, .syears', true), over: window.__G.overlap(), box: Math.round(document.querySelector('#sQ').getBoundingClientRect().width), year: document.querySelector('.sg .nm').getClientRects().length, h: Math.round(document.querySelector('.sg .nm').getBoundingClientRect().height) }));
    ok('G 195 px wide (a phone zoomed to 200 %): nothing sticks out or is cut off, nothing lies on anything else (the round button reaches 12 px into its neighbours in the bar), the box still takes text, the year stands on one line', w.wide.over <= 0 && !w.wide.out.length && !w.cut.length && !w.over.filter(t => !/^a\.scan/.test(t)).length && w.box >= 44 && w.year === 1 && w.h < 40, J(w));
  });
  await part('review: years while dragging', async () => {
    const x = await mkG(S390), p = await x.newPage(); await go(p); const q = await p.evaluate(() => { const r = document.querySelector('#sRange').getBoundingClientRect(); return { x: r.right - 12, y: r.top + 35 }; });
    const f = await finger(p, [q, { x: q.x - 26, y: q.y }], { stay: true }); const s = await p.evaluate(() => { const t = document.querySelector('#sYears'), i = window.__G.ink(t), k = document.querySelector('#sY1').getBoundingClientRect(); return { t: t.textContent, ink: i, ring: Math.round(k.bottom + 5) }; }); await f.up();
    ok('G while a year handle is dragged the years are written under it, clear of the ring around the handle', /^\d{4}–\d{4}$/.test(s.t) && (s.ink.y + s.ink.b) / 2 - 12 * 0.36 >= s.ring, J(s));
  });
  await part('review: on its side', async () => {
    const x = await mkG(LAND), p = await x.newPage(); await go(p); const s = await p.evaluate(() => { const c = document.querySelector('#sResults .cell').getBoundingClientRect(), b = document.querySelector('.tabbar').getBoundingClientRect(); return { top: Math.round(c.top), bottom: Math.round(c.bottom), bar: Math.round(b.top) }; });
    ok('G on its side (844x390) the first pictures begin above the bar', s.bar - s.top >= 30, J(s));
  });
  }
