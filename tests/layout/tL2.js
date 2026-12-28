// the round scan button: starts the camera when the scan page is empty, only shows the page otherwise; #scan by address, back button or another link never starts it
const { BASE, openCam, camState, pick, shot, ok, settled, shown, finish } = require('./hl.js');
const SCAN = '.tabbar a[data-tab="scan"]';
(async () => {
  let { browser, page, ctl, ctx } = await openCam();
  const live = p => p.waitForFunction(() => document.querySelector('#stage').dataset.state === 'live', null, { timeout: 8000 });
  const tap = async sel => { await page.waitForTimeout(400); await page.click(sel); };
  const off = async () => { await tap('[data-act="cam-stop"]'); await page.waitForFunction(() => document.querySelector('#stage').dataset.state === 'idle'); };
  // ---- from each page, stage idle: one tap to the viewfinder
  let n = 0;
  for (const v of ['search', 'collection', 'stats', 'history']) {
    await page.goto(BASE + '#' + v); await shown(page, v);
    await tap(SCAN); await shown(page, 'scan'); await live(page);
    const s = await camState(page); n++;
    ok('from ' + v + ': the scan button opens the scan page and the camera is on (asked for once)', s.view === 'view-scan' && s.hash === '#scan' && s.stage === 'live' && s.live && s.gum === n && s.cur === 'scan' && s.title === '掃描' && s.msg === '', JSON.stringify(s));
    ok('from ' + v + ': focus stays on the button in the bar, as with the other tabs (the shutter is the next thing a keyboard reaches on the page)', await page.evaluate(() => document.activeElement === document.querySelector('.tabbar a[data-tab="scan"]') && !!document.querySelector('.shutter').getClientRects().length));
    if (v === 'search') await shot(page, 'tL2-390-camera');
    // leave by the bar: the camera goes off with the page
    await tap('.tabbar a[data-tab="search"]'); await shown(page, 'search');
    const s2 = await camState(page);
    ok('from ' + v + ': leaving the scan page turns the camera off', !s2.live && s2.stage === 'idle', JSON.stringify(s2));
  }
  // ---- no hash at all (the start page), then the button
  await page.goto(BASE); await page.reload(); await settled(page);
  await tap(SCAN); await shown(page, 'scan'); await live(page);
  let s = await camState(page); n = s.gum;
  ok('from the start page (no hash): camera on', s.stage === 'live' && s.hash === '#scan' && n === 1, JSON.stringify(s));
  // ---- already on the scan page
  await tap(SCAN); await page.waitForTimeout(500);
  s = await camState(page);
  ok('pressed while the camera is already on: nothing changes (not asked for again)', s.stage === 'live' && s.live && s.gum === n, JSON.stringify(s));
  await off();
  s = await camState(page);
  ok('關閉相機 still closes it', s.stage === 'idle' && !s.live && s.view === 'view-scan');
  await tap(SCAN); await live(page);
  s = await camState(page); n++;
  ok('pressed on the scan page with the stage idle: starts the camera', s.stage === 'live' && s.gum === n && s.hash === '#scan', JSON.stringify(s));
  await off();
  // by keyboard
  await page.focus(SCAN); await page.keyboard.press('Enter'); await live(page);
  s = await camState(page); n++;
  ok('Enter on the scan button (keyboard) does the same', s.stage === 'live' && s.gum === n, JSON.stringify(s));
  await off();
  // 開啟相機 itself is untouched
  await tap('.stage-idle [data-act="cam-start"]'); await live(page); n++;
  ok('開啟相機 still starts it', (await camState(page)).gum === n);
  await off();

  // ---- #scan by address, reload, back button, forward button: never starts it
  await page.goto(BASE + '#search'); await shown(page, 'search');
  await tap(SCAN); await live(page); n = (await camState(page)).gum;
  await tap('.tabbar a[data-tab="stats"]'); await shown(page, 'stats');
  await page.goBack(); await shown(page, 'scan'); await page.waitForTimeout(600);
  s = await camState(page);
  ok('back button to #scan (the page the button had opened): the camera does not start by itself', s.view === 'view-scan' && s.stage === 'idle' && !s.live && s.gum === n, JSON.stringify(s));
  await page.goBack(); await shown(page, 'search'); await page.goForward(); await shown(page, 'scan'); await page.waitForTimeout(600);
  s = await camState(page);
  ok('forward button to #scan: no camera', s.stage === 'idle' && s.gum === n, JSON.stringify(s));
  await page.reload(); await shown(page, 'scan'); await page.waitForTimeout(600);
  s = await camState(page);
  ok('reload on #scan: no camera', s.stage === 'idle' && s.gum === 0, JSON.stringify(s));
  await page.goto(BASE + '#search'); await shown(page, 'search');
  await page.evaluate(() => { location.hash = '#scan'; }); await shown(page, 'scan'); await page.waitForTimeout(600);
  s = await camState(page);
  ok('#scan typed into the address: no camera', s.stage === 'idle' && s.gum === 0, JSON.stringify(s));
  // Ctrl+click opens the scan page elsewhere: this page stays, and no start is left pending for a later visit
  await page.goto(BASE + '#search'); await shown(page, 'search'); await page.waitForTimeout(400);
  const popup = ctx.waitForEvent('page', { timeout: 4000 }).catch(() => null);
  await page.click(SCAN, { modifiers: ['Control'] });
  const p2 = await popup; if (p2) { await p2.waitForTimeout(500); ok('Ctrl+click: the new tab shows the scan page without the camera', await p2.evaluate(() => !document.querySelector('#view-scan').hidden && document.querySelector('#stage').dataset.state === 'idle' && window.__gum === 0)); await p2.close(); }
  await page.waitForTimeout(300);
  await page.evaluate(() => { location.hash = '#scan'; }); await shown(page, 'scan'); await page.waitForTimeout(600);
  s = await camState(page);
  ok('Ctrl+click on the button: this page is left alone, a later #scan does not start the camera', s.stage === 'idle' && s.gum === 0, JSON.stringify(s));

  // ---- pressed twice quickly
  await page.goto(BASE + '#search'); await page.reload(); await shown(page, 'search'); await page.waitForTimeout(500);
  let b = await page.locator(SCAN).boundingBox();
  await page.touchscreen.tap(b.x + 32, b.y + 32); await page.touchscreen.tap(b.x + 32, b.y + 32);
  await live(page); await page.waitForTimeout(700);
  s = await camState(page);
  ok('pressed twice quickly from another page: the camera is asked for once and stays on', s.stage === 'live' && s.live && s.gum === 1 && s.view === 'view-scan', JSON.stringify(s));
  ok('… and the second tap pressed nothing on the scan page (no photo taken, no request to the recognition service)', !s.res && (await page.evaluate(() => !document.querySelector('#stage').classList.contains('busy'))));
  await off();
  await page.waitForTimeout(500);
  b = await page.locator(SCAN).boundingBox();
  await page.touchscreen.tap(b.x + 32, b.y + 32); await page.touchscreen.tap(b.x + 32, b.y + 32);
  await live(page); await page.waitForTimeout(700);
  s = await camState(page);
  ok('pressed twice quickly on the idle scan page: asked for once more, camera on', s.stage === 'live' && s.gum === 2, JSON.stringify(s));
  await off();

  // ---- a scan result on the scan page: the button only shows the page
  await pick(page); await page.waitForSelector('#resHead'); await page.waitForFunction(() => !document.querySelector('#stage').classList.contains('busy'));
  n = (await camState(page)).gum;
  await tap(SCAN); await page.waitForTimeout(500);
  s = await camState(page);
  ok('result on the page, button pressed on the scan page: nothing changes', s.res && s.stage === 'shot' && s.gum === n && !s.live, JSON.stringify(s));
  await tap('.tabbar a[data-tab="search"]'); await shown(page, 'search');
  await tap(SCAN); await shown(page, 'scan'); await page.waitForTimeout(600);
  s = await camState(page);
  ok('result on the scan page, button pressed from the search page: the page with the result shows, the camera does not start', s.view === 'view-scan' && s.res && s.stage === 'shot' && s.gum === n && !s.live, JSON.stringify(s));
  ok('… the buttons of the result go on from there (再拍一張 / 換一張照片 is offered)', await page.evaluate(() => !!document.querySelector('#results [data-act="retake"]')));
  await shot(page, 'tL2-390-result');
  // ---- a typed look-up showing
  await page.fill('#findQ', 'st003'); await page.press('#findQ', 'Enter'); await page.waitForFunction(() => /^#find=st003/.test(location.hash) && document.querySelector('#results a[data-resume]'));
  await tap(SCAN); await shown(page, 'scan'); await page.waitForFunction(() => location.hash === '#scan'); await page.waitForTimeout(600);
  s = await camState(page);
  ok('typed look-up showing (over a scan result): the button goes to #scan, the result is back, no camera', s.hash === '#scan' && s.res && s.stage === 'shot' && s.gum === n, JSON.stringify(s));
  await ctx.close(); await browser.close();

  ({ browser, page, ctl, ctx } = await openCam());
  await page.goto(BASE + '#find=sw0585'); await page.waitForSelector('#resHead'); await page.waitForTimeout(500);
  await page.click(SCAN); await page.waitForFunction(() => location.hash === '#scan'); await page.waitForTimeout(700);
  s = await camState(page);      // one press ends at the viewfinder unless a photo is there
  ok('typed look-up showing (nothing else on the scan page): the look-up is put away and the camera starts', s.view === 'view-scan' && s.hash === '#scan' && s.stage === 'live' && s.gum === 1 && !s.res && s.title === '掃描', JSON.stringify(s));
  await page.waitForTimeout(400); await page.click(SCAN); await live(page);
  s = await camState(page);
  ok('… pressed again: the camera stays on, it is not asked for a second time', s.stage === 'live' && s.gum === 1, JSON.stringify(s));
  // look-up left behind on another tab: the same as when it is showing — the look-up is put away and the camera starts
  await page.goto(BASE + '#find=sw0585'); await page.reload(); await page.waitForSelector('#resHead'); await page.waitForTimeout(500);
  await page.click('.tabbar a[data-tab="search"]'); await shown(page, 'search'); await page.waitForTimeout(400);
  await page.click(SCAN); await shown(page, 'scan'); await page.waitForTimeout(700);
  s = await camState(page);
  ok('look-up left on the scan page, button pressed from the search page: it is put away and the camera starts', s.hash === '#scan' && s.stage === 'live' && s.gum === 1 && !s.res && s.title === '掃描', JSON.stringify(s));
  await page.waitForTimeout(400); await page.click(SCAN); await live(page);
  s = await camState(page);
  ok('… pressed again: camera on', s.stage === 'live' && s.gum === 1, JSON.stringify(s));
  // picking a photo while decoding is "something on the page" too
  await page.click('[data-act="cam-stop"]'); await page.waitForTimeout(500);
  await pick(page); await page.click(SCAN); await page.waitForSelector('#resHead'); await page.waitForTimeout(400);
  s = await camState(page);
  ok('button pressed while a picked photo is being read: the scan goes on, the camera does not start', s.res && s.gum === 1 && s.stage === 'shot', JSON.stringify(s));
  ok('first part: no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('first part: no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  await ctx.close(); await browser.close();

  // ---- the camera is refused
  ({ browser, page, ctl, ctx } = await openCam({ deny: true }));
  await page.goto(BASE + '#search'); await settled(page); await page.waitForSelector('#sResults .cell');
  await page.fill('#sQ', 'trooper'); await page.press('#sQ', 'Enter'); await settled(page);
  const before = await page.evaluate(() => JSON.stringify([localStorage.getItem('mfs.collection'), localStorage.getItem('mfs.history')]));
  await page.waitForTimeout(400); await page.click(SCAN); await shown(page, 'scan'); await page.waitForFunction(() => !document.querySelector('#camMsg').hidden);
  s = await camState(page);
  const want = '相機沒有開啟權限。請到瀏覽器設定允許這個網站使用相機，或改用「選照片」。iPhone 可以在 Safari 的「網站設定」把相機改成「允許」，之後就不會每次再問。';
  ok('camera refused: the scan page shows the existing message and stays idle', s.view === 'view-scan' && s.hash === '#scan' && s.stage === 'idle' && !s.live && s.gum === 1 && s.msg === want, JSON.stringify(s));
  ok('camera refused: 開啟相機 and 選照片 are still there, no window opened, nothing saved changed', await page.evaluate(() => !!document.querySelector('.stage-idle [data-act="cam-start"]').getClientRects().length && !!document.querySelector('.stage-idle [data-act="pick"]').getClientRects().length && !document.querySelector('dialog[open]')) && await page.evaluate(() => JSON.stringify([localStorage.getItem('mfs.collection'), localStorage.getItem('mfs.history')])) === before);
  await shot(page, 'tL2-390-refused');
  await page.waitForTimeout(400); await page.click('.tabbar a[data-tab="search"]'); await shown(page, 'search'); await settled(page);
  ok('camera refused: the search page is as it was left (text and list)', await page.inputValue('#sQ') === 'trooper' && await page.evaluate(() => document.querySelectorAll('#sResults .cell').length > 0 && /共 [\d,]+ 款$/.test(__sum())));
  await page.goto(BASE + '#scan'); await page.reload(); await shown(page, 'scan'); await page.waitForTimeout(500);
  s = await camState(page);
  ok('camera refused earlier: #scan by address shows no message and asks for nothing', s.msg === '' && s.gum === 0, JSON.stringify(s));
  ok('refused: no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  ok('refused: no stray requests', ctl.stray.length === 0, ctl.stray.join(' '));
  await ctx.close(); await browser.close();

  // ---- a browser without a camera interface at all
  ({ browser, page, ctl, ctx } = await openCam());
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true }); });
  await page.goto(BASE + '#search'); await shown(page, 'search'); await page.waitForTimeout(400);
  await page.click(SCAN); await shown(page, 'scan'); await page.waitForFunction(() => !document.querySelector('#camMsg').hidden);
  s = await camState(page);
  ok('no camera interface: the existing "this browser cannot open the camera" message, page idle', /這個瀏覽器開不了相機/.test(s.msg) && s.stage === 'idle' && s.view === 'view-scan', JSON.stringify(s));
  ok('no camera interface: no page errors', ctl.errors.length === 0, ctl.errors.join(' | '));
  await ctx.close(); await browser.close();
  finish('tL2');
})();
