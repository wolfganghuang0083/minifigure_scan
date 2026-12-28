// the scan page under the new bar: camera on (shutter clear of the raised button), a result card, the toast; 320 and 390 wide, plus a short and a landscape screen
const { BASE, openCam, camState, pick, shot, ok, settled, shown, finish } = require('./hl.js');
const SCAN = '.tabbar a[data-tab="scan"]';
(async () => {
  for (const [name, vp] of [['390', { width: 390, height: 844 }], ['320', { width: 320, height: 568 }], ['360x640', { width: 360, height: 640 }], ['667x375', { width: 667, height: 375 }]]) {
    const { browser, page, ctl, ctx } = await openCam({ ctx: { viewport: vp } });
    await page.goto(BASE + '#search'); await shown(page, 'search'); await page.waitForTimeout(400);
    await page.click(SCAN); await shown(page, 'scan'); await page.waitForFunction(() => document.querySelector('#stage').dataset.state === 'live'); await page.waitForTimeout(300);
    const cam = await page.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), sh = r('.shutter'), sc = r('.tabbar a.scan'), nav = r('.tabbar'), st = r('#stage'), bar = r('#liveBar'), off = r('[data-act="cam-stop"]');
      const hit = (x, y) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('[data-act]') || e).dataset.act || e.tagName : ''; };
      return { shutter: [Math.round(sh.top), Math.round(sh.bottom), Math.round(sh.left), Math.round(sh.right)], scan: [Math.round(sc.top), Math.round(sc.left), Math.round(sc.right)], navTop: Math.round(nav.top), stage: [Math.round(st.top), Math.round(st.height)], barBottom: Math.round(bar.bottom), y: Math.round(scrollY), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        hitMid: hit((sh.left + sh.right) / 2, (sh.top + sh.bottom) / 2), hitLow: hit((sh.left + sh.right) / 2, sh.bottom - 3), offVisible: off.top >= 0 && off.bottom <= sc.top, findHidden: !document.querySelector('#formFind').getClientRects().length || getComputedStyle(document.querySelector('#formFind')).visibility === 'hidden' || document.querySelector('#view-scan').classList.contains('shooting') }; });
    ok(name + ': camera on — the whole shutter is above the raised button (and the bar) without scrolling', cam.shutter[1] <= cam.scan[0] && cam.scan[0] < cam.navTop && cam.y === 0 && cam.shutter[0] > cam.stage[0], JSON.stringify(cam));
    ok(name + ': camera on — a tap on the shutter, even on its lowest edge, reaches the shutter', cam.hitMid === 'shoot' && cam.hitLow === 'shoot', cam.hitMid + ' ' + cam.hitLow);
    ok(name + ': camera on — the picture keeps a usable height, 關閉相機 is in view, no sideways scroll', cam.stage[1] >= 96 && cam.offVisible && cam.wide <= 0, JSON.stringify(cam));
    await shot(page, 'tL4-' + name + '-camera');
    // shoot: the result card; its last button is not behind the bar when scrolled to the end
    await page.waitForTimeout(400); await page.click('.shutter'); await page.waitForSelector('#resHead'); await page.waitForFunction(() => !document.querySelector('#stage').classList.contains('busy')); await page.waitForTimeout(500);
    const res = await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); const kids = Array.from(document.querySelectorAll('#view-scan *')).filter(e => e.getClientRects().length), last = Math.max.apply(null, kids.map(e => e.getBoundingClientRect().bottom)), sc = document.querySelector('.tabbar a.scan').getBoundingClientRect();
      return { last: Math.round(last), scanTop: Math.round(sc.top), wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, y: Math.round(scrollY) }; });
    ok(name + ': result card — scrolled to the end, everything is above the raised button; no sideways scroll', res.last <= res.scanTop && res.wide <= 0 && res.y > 0, JSON.stringify(res));
    await shot(page, 'tL4-' + name + '-result-end');
    await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(200);
    await shot(page, 'tL4-' + name + '-result');
    // add to the collection: the toast (with 復原) shows clear of the raised button
    await page.waitForTimeout(400); await page.locator('#results [data-act="add"]').first().scrollIntoViewIfNeeded(); await page.locator('#results [data-act="add"]').first().click();
    await page.waitForFunction(() => document.querySelector('#toast').classList.contains('on')); await page.waitForTimeout(350);
    const toast = await page.evaluate(() => { const t = document.querySelector('#toast').getBoundingClientRect(), sc = document.querySelector('.tabbar a.scan').getBoundingClientRect(), a = document.querySelector('#toastAct'); const e = a && !a.hidden ? a.getBoundingClientRect() : null;
      return { low: document.querySelector('#toast').classList.contains('low'), t: [Math.round(t.top), Math.round(t.bottom), Math.round(t.left), Math.round(t.right)], sc: [Math.round(sc.top), Math.round(sc.left), Math.round(sc.right)], clear: t.bottom <= sc.top || t.top >= sc.bottom || t.right <= sc.left || t.left >= sc.right,
        actHit: e ? (document.elementFromPoint((e.left + e.right) / 2, (e.top + e.bottom) / 2) || {}).id || '' : 'none', inView: t.top >= 0 && t.bottom <= innerHeight && t.left >= 0 && t.right <= innerWidth }; });
    ok(name + ': the toast after 加入收藏 is in view and does not sit under the raised button; 復原 can be pressed', toast.inView && toast.clear && (toast.actHit === 'toastAct' || toast.actHit === 'none'), JSON.stringify(toast));
    await shot(page, 'tL4-' + name + '-toast');
    // the same toast when the button pressed is near the top of the screen: it moves to the bottom, above the raised button
    await page.waitForFunction(() => !document.querySelector('#toast').classList.contains('on'), null, { timeout: 12000 });      // the first toast sits at the top, exactly where the next tap goes: wait until it has left
    await page.evaluate(() => { const b = document.querySelector('#results [data-act="add"]'); window.scrollTo(0, window.scrollY + b.getBoundingClientRect().top - 12); });
    await page.waitForTimeout(400);
    const ab = await page.locator('#results [data-act="add"]').first().boundingBox();
    if (ab.y < 60) {
      await page.touchscreen.tap(ab.x + ab.width / 2, ab.y + ab.height / 2);
      await page.waitForFunction(() => document.querySelector('#toast').classList.contains('low'), null, { timeout: 4000 }); await page.waitForTimeout(350);
      const low = await page.evaluate(() => { const t = document.querySelector('#toast').getBoundingClientRect(), sc = document.querySelector('.tabbar a.scan').getBoundingClientRect(); return { t: [Math.round(t.top), Math.round(t.bottom), Math.round(t.left), Math.round(t.right)], scanTop: Math.round(sc.top), ih: innerHeight, iw: innerWidth }; });
      ok(name + ': the toast in its low position ends above the raised button, inside the screen', low.t[1] <= low.scanTop && low.t[0] >= 0 && low.t[2] >= 0 && low.t[3] <= low.iw, JSON.stringify(low));
      await shot(page, 'tL4-' + name + '-toast-low');
    } else ok(name + ': the toast in its low position (the add button could not be brought near the top on this screen: page too short)', true, ab.y);
    ok(name + ': no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
    ok(name + ': no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
    await ctx.close(); await browser.close();
  }
  finish('tL4');
})();
