  /* ---------- U. after a failed look-up: when is BigGo asked again? ---------- */
  {
  reset();
  const qOf = u => decodeURIComponent(u.split('/search/')[1].split('/product')[0]);
  const asked = () => tw.hits.map(h => qOf(h.url)).join(' | ');
  const rowText = p => p.evaluate(() => { const r = document.querySelector('#results .twrow'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : '(none)'; });
  const settle = async p => { await p.waitForFunction(() => { const r = document.querySelector('#results .twrow'); return !r || !/查台灣賣場的開價…/.test(r.textContent); }, null, { timeout: 20000 }).catch(() => {}); };
  const x = await mk({ hasTouch: true }); const p = await x.newPage(); watch(p);
  tw.mode = 'fail';
  fakeItems = [item('sw0585', 'Stormtrooper', 0.9)];
  await openScan(p); await scanBy(p, () => pick(p)); await settle(p); await p.waitForTimeout(4000);
  const a = tw.hits.length, r1 = await rowText(p);
  ok('U a failed look-up sends two requests and then nothing more while the result stays on screen', a === 2 && /^讀不到台灣賣場的開價/.test(r1), asked() + ' :: ' + r1);
  await p.evaluate(() => { location.hash = '#history'; }); await p.waitForSelector('[data-act="hist-open"]'); await p.waitForTimeout(300);
  const b = tw.hits.length;
  await p.locator('[data-act="hist-open"]').first().click(); await p.waitForSelector('#results .twrow'); await settle(p); await p.waitForTimeout(600);
  ok('U (records behaviour) opening the same entry from the history asks again (two more requests)', b === 2 && tw.hits.length === 4, b + ' -> ' + tw.hits.length + ' ' + asked());
  await x.close();
  }
